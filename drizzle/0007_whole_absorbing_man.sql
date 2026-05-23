CREATE TABLE `emergency_contacts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`athleteProfileId` int NOT NULL,
	`userId` int NOT NULL,
	`contactName` varchar(128) NOT NULL,
	`contactPhone` varchar(32) NOT NULL,
	`contactRelationship` varchar(64) NOT NULL,
	`medicalConditions` text,
	`allergies` text,
	`medications` text,
	`physicianName` varchar(128),
	`physicianPhone` varchar(32),
	`mediaRelease` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emergency_contacts_id` PRIMARY KEY(`id`),
	CONSTRAINT `emergency_contacts_athleteProfileId_unique` UNIQUE(`athleteProfileId`)
);
--> statement-breakpoint
ALTER TABLE `emergency_contacts` ADD CONSTRAINT `emergency_contacts_athleteProfileId_athlete_profiles_id_fk` FOREIGN KEY (`athleteProfileId`) REFERENCES `athlete_profiles`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `emergency_contacts` ADD CONSTRAINT `emergency_contacts_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;