CREATE TABLE "engagement" (
	"owner_id" uuid PRIMARY KEY NOT NULL,
	"last_active_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "considered_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "times_deferred" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "engagement" ADD CONSTRAINT "engagement_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
SELECT public.install_revision_triggers();