CREATE TABLE "greetings" (
	"id" integer PRIMARY KEY NOT NULL,
	"message" text NOT NULL
);
--> statement-breakpoint
INSERT INTO greetings (id, message) VALUES (1, 'Hello from PostgreSQL');
