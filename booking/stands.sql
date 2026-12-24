CREATE TABLE `holds` (
	`stand` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`receipt` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `holds_owner_unique` ON `holds` (`owner`);--> statement-breakpoint
CREATE UNIQUE INDEX `holds_receipt_unique` ON `holds` (`receipt`);