CREATE TABLE `orders` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`request_id` text NOT NULL,
	`owner_id` text NOT NULL,
	`session_id` text NOT NULL,
	`table_number` text NOT NULL,
	`items_json` text NOT NULL,
	`note` text DEFAULT '' NOT NULL,
	`total_slices` integer NOT NULL,
	`status` text DEFAULT 'received' NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `table_sessions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `orders_session_request_idx` ON `orders` (`session_id`,`request_id`);--> statement-breakpoint
CREATE INDEX `orders_owner_date_idx` ON `orders` (`owner_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `orders_session_date_idx` ON `orders` (`session_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `table_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`token_hash` text NOT NULL,
	`owner_id` text NOT NULL,
	`table_number` text NOT NULL,
	`active` integer DEFAULT 1 NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_token_idx` ON `table_sessions` (`token_hash`);