CREATE TABLE `athlete_profiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`athleteName` varchar(128) NOT NULL,
	`athleteAge` int NOT NULL,
	`parentName` varchar(128) NOT NULL,
	`phone` varchar(32) NOT NULL,
	`experience` varchar(64) NOT NULL,
	`goals` varchar(128) NOT NULL,
	`preferredDays` varchar(128) NOT NULL,
	`placedGroup` varchar(64) NOT NULL,
	`placedGroupTag` varchar(32) NOT NULL,
	`placedScheduleDays` varchar(64) NOT NULL,
	`placedScheduleTime` varchar(64) NOT NULL,
	`status` enum('pending','active','inactive') NOT NULL DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `athlete_profiles_id` PRIMARY KEY(`id`)
);
