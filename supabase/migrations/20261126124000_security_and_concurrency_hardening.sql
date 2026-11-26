-- Migration: 20261126124000_security_and_concurrency_hardening.sql
-- Description:
--   1. Fix concurrency race condition on first payment in public.register_patient_payment
--      by locking the parent appointment row with FOR UPDATE.
--   2. Harden public.get_financial_report SECURITY DEFINER function with explicit
--      SET search_path TO 'public'.

-- 1. Harden register_patient_payment concurrency lock on parent appointment
CREATE OR REPLACE FUNCTION public.register_patient_payment(
    p_appointment_id uuid,
    p_patient_id uuid,
    p_type text,
    p_amount numeric,
    p_user_id uuid,
    p_reason text DEFAULT NULL::text,
    p_reversed_payment_id uuid DEFAULT NULL::uuid
)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_appointment_amount  numeric(10, 2);
    v_paid_total          numeric(10, 2);
    v_balance             numeric(10, 2);
    v_original_type       text;
    v_original_amount     numeric(10, 2);
    v_new_id              uuid;
    v_branch_id           uuid;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Solo un administrador puede registrar pagos.';
    END IF;
    IF p_type NOT IN ('pago', 'reverso') THEN
        RAISE EXCEPTION 'Tipo de pago inválido: %. Debe ser "pago" o "reverso".', p_type;
    END IF;
    IF p_amount IS NULL OR p_amount <= 0 THEN
        RAISE EXCEPTION 'El monto debe ser mayor que cero.';
    END IF;

    -- Bloquear la fila de la cita padre garantiza serialización incluso cuando aún existen 0 pagos previos.
    SELECT amount, branch_id
    INTO v_appointment_amount, v_branch_id
    FROM public.appointments
    WHERE id = p_appointment_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La cita con ID % no existe.', p_appointment_id;
    END IF;
    IF v_appointment_amount IS NULL THEN
        RAISE EXCEPTION 'La cita no tiene monto definido. Establezca appointments.amount antes de registrar pagos.';
    END IF;

    -- Bloquear también las filas de pagos existentes de la cita
    PERFORM 1 FROM public.patient_payments WHERE appointment_id = p_appointment_id FOR UPDATE;

    SELECT COALESCE(SUM(CASE type WHEN 'pago' THEN amount WHEN 'reverso' THEN -amount END), 0)
    INTO v_paid_total FROM public.patient_payments WHERE appointment_id = p_appointment_id;

    v_balance := v_appointment_amount - v_paid_total;
    IF p_type = 'pago' THEN
        IF p_amount > v_balance THEN
            RAISE EXCEPTION 'El pago (%) excede el saldo pendiente de la cita (%).', p_amount, v_balance;
        END IF;
    ELSIF p_type = 'reverso' THEN
        IF p_reversed_payment_id IS NULL THEN
            RAISE EXCEPTION 'Un reverso debe referenciar el pago original mediante reversed_payment_id.';
        END IF;
        SELECT type, amount INTO v_original_type, v_original_amount
        FROM public.patient_payments WHERE id = p_reversed_payment_id FOR UPDATE;
        IF NOT FOUND THEN
            RAISE EXCEPTION 'El pago original con ID % no existe.', p_reversed_payment_id;
        END IF;
        IF v_original_type <> 'pago' THEN
            RAISE EXCEPTION 'El registro referenciado (ID %) no es un pago; no se puede revertir un reverso.', p_reversed_payment_id;
        END IF;
        IF p_amount > v_original_amount THEN
            RAISE EXCEPTION 'El monto del reverso (%) excede el monto del pago original (%).', p_amount, v_original_amount;
        END IF;
    END IF;
    INSERT INTO public.patient_payments (appointment_id, patient_id, type, amount, reason, reversed_payment_id, created_by, branch_id)
    VALUES (p_appointment_id, p_patient_id, p_type, p_amount, p_reason, p_reversed_payment_id, p_user_id, v_branch_id)
    RETURNING id INTO v_new_id;
    RETURN v_new_id;
END;
$function$;

-- 2. Harden get_financial_report with explicit SET search_path TO 'public'
CREATE OR REPLACE FUNCTION public.get_financial_report(
    p_date_from text,
    p_date_to text,
    p_branch_id text DEFAULT NULL::text
)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    v_totales       jsonb;
    v_por_dentista  jsonb;
    v_por_tipo      jsonb;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION
            'Acceso denegado. Solo los administradores pueden consultar reportes financieros.';
    END IF;

    SELECT jsonb_build_object(
        'total_pagado',
            COALESCE(SUM(CASE WHEN type = 'pago'    THEN amount ELSE 0 END), 0),
        'total_reversado',
            COALESCE(SUM(CASE WHEN type = 'reverso' THEN amount ELSE 0 END), 0),
        'neto',
            COALESCE(SUM(CASE WHEN type = 'pago'    THEN  amount
                              WHEN type = 'reverso' THEN -amount
                              ELSE 0 END), 0)
    )
    INTO v_totales
    FROM public.patient_payments
    WHERE created_at >= p_date_from::timestamptz
      AND created_at <= p_date_to::timestamptz
      AND (p_branch_id IS NULL OR p_branch_id = 'all' OR p_branch_id = 'ALL_BRANCHES' OR branch_id = p_branch_id::uuid);

    SELECT jsonb_agg(
        jsonb_build_object(
            'dentist_id',       a.dentist_id,
            'dentist_name',     pr.full_name,
            'total_pagado',
                COALESCE(SUM(CASE WHEN pp.type = 'pago'    THEN pp.amount ELSE 0 END), 0),
            'total_reversado',
                COALESCE(SUM(CASE WHEN pp.type = 'reverso' THEN pp.amount ELSE 0 END), 0),
            'neto',
                COALESCE(SUM(CASE WHEN pp.type = 'pago'    THEN  pp.amount
                                  WHEN pp.type = 'reverso' THEN -pp.amount
                                  ELSE 0 END), 0)
        )
        ORDER BY pr.full_name ASC
    )
    INTO v_por_dentista
    FROM public.patient_payments pp
    JOIN public.appointments a  ON a.id  = pp.appointment_id
    JOIN public.profiles     pr ON pr.id = a.dentist_id
    WHERE pp.created_at >= p_date_from::timestamptz
      AND pp.created_at <= p_date_to::timestamptz
      AND (p_branch_id IS NULL OR p_branch_id = 'all' OR p_branch_id = 'ALL_BRANCHES' OR pp.branch_id = p_branch_id::uuid)
    GROUP BY a.dentist_id, pr.full_name;

    SELECT jsonb_agg(
        jsonb_build_object(
            'appointment_reason', COALESCE(a.reason, 'Sin tipo'),
            'total_pagado',
                COALESCE(SUM(CASE WHEN pp.type = 'pago'    THEN pp.amount ELSE 0 END), 0),
            'total_reversado',
                COALESCE(SUM(CASE WHEN pp.type = 'reverso' THEN pp.amount ELSE 0 END), 0),
            'neto',
                COALESCE(SUM(CASE WHEN pp.type = 'pago'    THEN  pp.amount
                                  WHEN pp.type = 'reverso' THEN -pp.amount
                                  ELSE 0 END), 0)
        )
        ORDER BY COALESCE(a.reason, 'Sin tipo') ASC
    )
    INTO v_por_tipo
    FROM public.patient_payments pp
    JOIN public.appointments a ON a.id = pp.appointment_id
    WHERE pp.created_at >= p_date_from::timestamptz
      AND pp.created_at <= p_date_to::timestamptz
      AND (p_branch_id IS NULL OR p_branch_id = 'all' OR p_branch_id = 'ALL_BRANCHES' OR pp.branch_id = p_branch_id::uuid)
    GROUP BY a.reason;

    RETURN jsonb_build_object(
        'totales',          v_totales,
        'por_odontologo',   COALESCE(v_por_dentista, '[]'::jsonb),
        'por_tipo_cita',    COALESCE(v_por_tipo,     '[]'::jsonb)
    );
END;
$function$;
