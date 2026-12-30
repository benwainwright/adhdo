CREATE TABLE "calendars" (
	"owner_id" uuid PRIMARY KEY NOT NULL,
	"encrypted_token" text NOT NULL,
	"encrypted_events" text,
	"checked_at" timestamp with time zone,
	"has_lapsed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "calendars" ADD CONSTRAINT "calendars_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
SELECT public.install_revision_triggers();