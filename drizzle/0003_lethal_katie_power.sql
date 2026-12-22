CREATE TYPE "public"."college_request_status" AS ENUM('PENDING', 'APPROVED', 'REJECTED');--> statement-breakpoint
ALTER TYPE "public"."user_role" ADD VALUE 'SUPER_ADMIN';--> statement-breakpoint
CREATE TABLE "college_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"college_name" text NOT NULL,
	"applicant_name" text NOT NULL,
	"applicant_email" text NOT NULL,
	"proof_url" text,
	"notes" text,
	"status" "college_request_status" DEFAULT 'PENDING' NOT NULL,
	"reviewed_by_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reviewed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "colleges" DROP CONSTRAINT "colleges_email_domain_unique";--> statement-breakpoint
ALTER TABLE "colleges" ALTER COLUMN "email_domain" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "colleges" ADD COLUMN "join_code" text NOT NULL;--> statement-breakpoint
ALTER TABLE "colleges" ADD COLUMN "join_enabled" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "college_requests" ADD CONSTRAINT "college_requests_reviewed_by_id_users_id_fk" FOREIGN KEY ("reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "colleges" ADD CONSTRAINT "colleges_join_code_unique" UNIQUE("join_code");