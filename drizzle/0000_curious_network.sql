CREATE TABLE `attempts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`module` text NOT NULL,
	`item_key` text NOT NULL,
	`score` real NOT NULL,
	`correct` integer NOT NULL,
	`tips_used` integer DEFAULT 0 NOT NULL,
	`duration_ms` integer DEFAULT 0 NOT NULL,
	`daily` text,
	`created_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE TABLE `cards` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`module` text NOT NULL,
	`due` integer NOT NULL,
	`stability` real NOT NULL,
	`difficulty` real NOT NULL,
	`elapsed_days` real DEFAULT 0 NOT NULL,
	`scheduled_days` real DEFAULT 0 NOT NULL,
	`learning_steps` integer DEFAULT 0 NOT NULL,
	`reps` integer DEFAULT 0 NOT NULL,
	`lapses` integer DEFAULT 0 NOT NULL,
	`state` integer DEFAULT 0 NOT NULL,
	`last_review` integer
);
--> statement-breakpoint
CREATE UNIQUE INDEX `cards_key_idx` ON `cards` (`key`);--> statement-breakpoint
CREATE TABLE `daily_results` (
	`day` text PRIMARY KEY NOT NULL,
	`grid` text NOT NULL,
	`score` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE TABLE `lesson_progress` (
	`lesson_id` text PRIMARY KEY NOT NULL,
	`stars` integer DEFAULT 0 NOT NULL,
	`best_score` real DEFAULT 0 NOT NULL,
	`completions` integer DEFAULT 0 NOT NULL,
	`completed_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE TABLE `profile` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text DEFAULT 'Apprenti' NOT NULL,
	`xp` integer DEFAULT 0 NOT NULL,
	`shavings` integer DEFAULT 30 NOT NULL,
	`streak` integer DEFAULT 0 NOT NULL,
	`best_streak` integer DEFAULT 0 NOT NULL,
	`last_played_day` text,
	`sound_on` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch())
);
