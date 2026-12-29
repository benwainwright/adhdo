CREATE TABLE "settings" (
	"id" integer PRIMARY KEY NOT NULL,
	"heading" text NOT NULL
);

--> statement-breakpoint
SELECT public.install_revision_triggers();
--> statement-breakpoint
INSERT INTO public.settings (id, heading) VALUES (1, 'Welcome');
