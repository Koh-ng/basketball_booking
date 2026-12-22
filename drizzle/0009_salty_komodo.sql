CREATE TABLE "bank_transactions" (
	"id" serial PRIMARY KEY NOT NULL,
	"sepay_id" text NOT NULL,
	"event_id" integer NOT NULL,
	"member_id" integer,
	"amount" integer NOT NULL,
	"content" text NOT NULL,
	"transaction_date" text NOT NULL,
	"dismissed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bank_transactions_sepay_id_unique" UNIQUE("sepay_id")
);
--> statement-breakpoint
ALTER TABLE "bank_transactions" ADD CONSTRAINT "bank_transactions_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_transactions" ADD CONSTRAINT "bank_transactions_member_id_members_id_fk" FOREIGN KEY ("member_id") REFERENCES "public"."members"("id") ON DELETE set null ON UPDATE no action;