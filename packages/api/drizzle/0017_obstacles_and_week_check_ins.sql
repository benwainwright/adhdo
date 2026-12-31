ALTER TABLE "task_events" ADD COLUMN "obstacle" text;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "obstacle" text;--> statement-breakpoint
ALTER TABLE "weekly_plans" ADD COLUMN "checked_on" date;--> statement-breakpoint
ALTER TABLE "weekly_plans" ADD COLUMN "carried" jsonb DEFAULT '[]'::jsonb NOT NULL;