CREATE OR REPLACE FUNCTION public.install_revision_triggers() RETURNS void LANGUAGE plpgsql AS $$
DECLARE
  target regclass;
BEGIN
  FOR target IN
    SELECT c.oid::regclass FROM pg_class c
    WHERE c.relnamespace = 'public'::regnamespace
      AND c.relkind IN ('r', 'p')
      AND c.relname <> 'data_version'
      AND NOT EXISTS (
        SELECT FROM pg_trigger t WHERE t.tgrelid = c.oid AND t.tgname = 'record_table_revision'
      )
  LOOP
    EXECUTE format(
      'CREATE TRIGGER record_table_revision AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON %s
       FOR EACH STATEMENT EXECUTE FUNCTION public.record_table_revision()', target);
  END LOOP;
  UPDATE public.data_version
  SET revisions = tracked.initial || revisions
  FROM (
    SELECT jsonb_object_agg(c.relname, 0) AS initial
    FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid
    WHERE c.relnamespace = 'public'::regnamespace AND t.tgname = 'record_table_revision'
  ) AS tracked
  WHERE id = 1 AND NOT revisions @> (tracked.initial || revisions);
END;
$$;
--> statement-breakpoint
SELECT public.install_revision_triggers();
