ALTER TABLE `holds` ADD `extra` text;--> statement-breakpoint
ALTER TABLE `holds` ADD `sponsor` text;--> statement-breakpoint
CREATE UNIQUE INDEX `holds_extra_unique` ON `holds` (`extra`);--> statement-breakpoint
CREATE UNIQUE INDEX `holds_sponsor_unique` ON `holds` (`sponsor`);