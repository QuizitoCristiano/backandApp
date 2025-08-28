CREATE TYPE "public"."user_role" AS ENUM('Student', 'manager');--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role" "user_role" DEFAULT 'Student' NOT NULL;