CREATE TABLE "task_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"task_id" uuid NOT NULL,
	"owner_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"deferred_until" date,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"owner_id" uuid NOT NULL,
	"title" text NOT NULL,
	"notes" text NOT NULL,
	"original_text" text,
	"due_date" date,
	"due_time" text,
	"hoped_from" date,
	"hoped_until" date,
	"estimate_minutes" integer,
	"effort" text NOT NULL,
	"importance" text NOT NULL,
	"status" text DEFAULT 'available' NOT NULL,
	"deferred_until" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"considered_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	CONSTRAINT "tasks_due_time" CHECK ("tasks"."due_time" IS NULL OR "tasks"."due_date" IS NOT NULL)
);
--> statement-breakpoint
ALTER TABLE "inbox_items" ADD COLUMN "state" text DEFAULT 'unprocessed' NOT NULL;--> statement-breakpoint
ALTER TABLE "inbox_items" ADD COLUMN "result_id" uuid;--> statement-breakpoint
ALTER TABLE "inbox_items" ADD COLUMN "processed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "task_events" ADD CONSTRAINT "task_events_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_events" ADD CONSTRAINT "task_events_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "task_events_owner_at" ON "task_events" USING btree ("owner_id","at");--> statement-breakpoint
CREATE INDEX "tasks_owner_status" ON "tasks" USING btree ("owner_id","status");--> statement-breakpoint
SELECT public.install_revision_triggers();
