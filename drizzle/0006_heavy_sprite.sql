CREATE TABLE `waivers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`athleteProfileId` int NOT NULL,
	`userId` int NOT NULL,
	`parentName` varchar(128) NOT NULL,
	`agreedToTerms` int NOT NULL DEFAULT 0,
	`ipAddress` varchar(64),
	`signedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `waivers_id` PRIMARY KEY(`id`),
	CONSTRAINT `waivers_athleteProfileId_unique` UNIQUE(`athleteProfileId`)
);
--> statement-breakpoint
ALTER TABLE `waivers` ADD CONSTRAINT `waivers_athleteProfileId_athlete_profiles_id_fk` FOREIGN KEY (`athleteProfileId`) REFERENCES `athlete_profiles`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `waivers` ADD CONSTRAINT `waivers_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;