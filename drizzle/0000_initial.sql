CREATE TABLE `leads` (
	`id` text PRIMARY KEY NOT NULL,
	`project_id` text,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text,
	`organisation` text,
	`comment` text,
	`projects_viewed` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `idx_leads_created_at` ON `leads` (`created_at`);--> statement-breakpoint
CREATE INDEX `idx_leads_project_id` ON `leads` (`project_id`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`long_description` text,
	`category` text NOT NULL,
	`image_url` text,
	`project_url` text,
	`technologies` text NOT NULL,
	`featured` integer DEFAULT 0,
	`sort_order` integer DEFAULT 0,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_projects_category` ON `projects` (`category`);--> statement-breakpoint
CREATE INDEX `idx_projects_featured` ON `projects` (`featured`);--> statement-breakpoint
CREATE INDEX `idx_projects_sort_order` ON `projects` (`sort_order`);