CREATE TABLE "data_version" (
	"id" integer PRIMARY KEY NOT NULL,
	"version" integer DEFAULT 0 NOT NULL,
	"revisions" jsonb DEFAULT '{}'::jsonb NOT NULL
);

--> statement-breakpoint
INSERT INTO public.data_version (id) VALUES (1);
--> statement-breakpoint
CREATE FUNCTION public.record_table_revision() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE public.data_version
  SET version = version + 1,
      revisions = jsonb_set(revisions, ARRAY[TG_TABLE_NAME::text], to_jsonb(version + 1))
  WHERE id = 1;
  RETURN NULL;
END;
$$;
--> statement-breakpoint
CREATE FUNCTION public.install_revision_triggers() RETURNS void LANGUAGE plpgsql AS $$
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
END;
$$;
--> statement-breakpoint
SELECT public.install_revision_triggers();
--> statement-breakpoint
CREATE FUNCTION public.track_new_tables() RETURNS event_trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM public.install_revision_triggers();
END;
$$;
--> statement-breakpoint
DO $$
BEGIN
  IF current_setting('is_superuser') = 'on' THEN
    CREATE EVENT TRIGGER track_new_tables ON ddl_command_end
      WHEN TAG IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      EXECUTE FUNCTION public.track_new_tables();
  END IF;
END;
$$;
