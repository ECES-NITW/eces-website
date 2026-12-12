CREATE TABLE `recruitment_applications` (
	`roll_number` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`section` text NOT NULL,
	`phone` text NOT NULL,
	`preferred_roles` text NOT NULL,
	`team_role` text NOT NULL,
	`answers` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `recruitment_settings` (
	`cohort` integer PRIMARY KEY NOT NULL,
	`accepting_applications` integer DEFAULT false NOT NULL,
	`deadline` integer
);
