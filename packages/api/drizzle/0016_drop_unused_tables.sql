DROP TABLE "greetings";
--> statement-breakpoint
DROP FUNCTION public.revise_greeting();
--> statement-breakpoint
DROP TABLE "settings";
--> statement-breakpoint
UPDATE public.data_version SET revisions = revisions - 'greetings' - 'settings' WHERE id = 1;
