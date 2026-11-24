-- New landing leads are handed to the next active sales user in the same market.
-- No sales user in that market leaves the lead unassigned. The cursor only moves when someone is chosen.
CREATE OR REPLACE FUNCTION public.crm_capture() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  src text;
  ref text := lower(COALESCE(NEW.referrer, ''));
  mk text;
  reps uuid[];
  cursor_value integer;
  chosen uuid;
BEGIN
  src := NULLIF(lower(NEW.utm->>'utm_source'), '');
  IF src IS NULL THEN
    src := CASE
      WHEN ref ~ 'facebook|fb\.|instagram' THEN 'facebook'
      WHEN ref ~ 'google' THEN 'google'
      WHEN ref ~ 'tiktok' THEN 'tiktok'
      WHEN ref ~ 'linkedin|lnkd' THEN 'linkedin'
      WHEN ref ~ 't\.co|twitter|x\.com' THEN 'x'
      WHEN ref ~ 'snapchat' THEN 'snapchat'
      ELSE 'direct'
    END;
  END IF;
  mk := CASE WHEN NEW.page_path ~ '^/e(/|$|\?)' THEN 'eg' ELSE 'sa' END;
  INSERT INTO public.crm_settings(id) VALUES (1) ON CONFLICT DO NOTHING;
  SELECT round_robin_cursor INTO cursor_value FROM public.crm_settings WHERE id = 1 FOR UPDATE;
  SELECT array_agg(user_id ORDER BY created_at, user_id) INTO reps
    FROM public.crm_users WHERE active AND role = 'sales' AND market = mk;
  IF COALESCE(array_length(reps, 1), 0) > 0 THEN
    chosen := reps[1 + (cursor_value % array_length(reps, 1))];
    UPDATE public.crm_settings SET round_robin_cursor = cursor_value + 1 WHERE id = 1;
  END IF;
  INSERT INTO public.leads(name, phone, email, company, source, attribution, consent, request_id, created_at, market, owner)
  VALUES (
    NEW.name, NEW.phone, NEW.email, NEW.company, src,
    COALESCE(NEW.utm, '{}'::jsonb) || jsonb_build_object('page_path', NEW.page_path, 'referrer', NEW.referrer),
    NEW.consent, NEW.id, NEW.created_at, mk, chosen
  );
  RETURN NEW;
END $$;
