CREATE TABLE `parent_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`passwordHash` varchar(256) NOT NULL,
	`sessionToken` varchar(256),
	`resetToken` varchar(256),
	`resetTokenExpiry` timestamp,
	`athleteProfileId` int,
	`firstName` varchar(64) NOT NULL,
	`lastName` varchar(64) NOT NULL,
	`avatarUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `parent_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `parent_users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
ALTER TABLE `parent_users` ADD CONSTRAINT `parent_users_athleteProfileId_athlete_profiles_id_fk` FOREIGN KEY (`athleteProfileId`) REFERENCES `athlete_profiles`(`id`) ON DELETE no action ON UPDATE no action;