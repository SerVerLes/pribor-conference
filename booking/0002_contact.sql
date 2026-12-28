ALTER TABLE `holds` ADD `email` text;--> statement-breakpoint
CREATE UNIQUE INDEX `holds_email_unique` ON `holds` (`email`);