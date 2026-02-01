-- AlterTable
ALTER TABLE `tickets` ADD COLUMN `cancellationReason` TEXT NULL,
    ADD COLUMN `cancelledAt` DATETIME(3) NULL,
    ADD COLUMN `entryCount` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `lastScannedAt` DATETIME(3) NULL,
    ADD COLUMN `refundAmount` DOUBLE NULL,
    ADD COLUMN `refundedAt` DATETIME(3) NULL,
    ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'active',
    ADD COLUMN `ticketTypeId` INTEGER NULL;

-- AlterTable
ALTER TABLE `users` ADD COLUMN `resetTokenExpires` DATETIME(3) NULL,
    ADD COLUMN `resetTokenHash` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `ticket_types` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `price` DOUBLE NOT NULL,
    `totalTickets` INTEGER NOT NULL,
    `ticketsSold` INTEGER NOT NULL DEFAULT 0,
    `entryPolicy` VARCHAR(191) NOT NULL DEFAULT 'single',
    `maxEntries` INTEGER NOT NULL DEFAULT 1,
    `validFrom` DATETIME(3) NULL,
    `validTo` DATETIME(3) NULL,
    `eventId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ticket_types_eventId_idx`(`eventId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ticket_scans` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `direction` VARCHAR(191) NOT NULL DEFAULT 'IN',
    `scannedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `ticketId` INTEGER NOT NULL,
    `scannedById` INTEGER NOT NULL,
    `entryPointId` INTEGER NULL,

    INDEX `ticket_scans_ticketId_idx`(`ticketId`),
    INDEX `ticket_scans_scannedById_idx`(`scannedById`),
    INDEX `ticket_scans_entryPointId_idx`(`entryPointId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `entry_points` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `description` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `eventId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `entry_points_eventId_idx`(`eventId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `agent_permissions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `agentId` INTEGER NOT NULL,
    `entryPointId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `agent_permissions_agentId_idx`(`agentId`),
    INDEX `agent_permissions_entryPointId_idx`(`entryPointId`),
    UNIQUE INDEX `agent_permissions_agentId_entryPointId_key`(`agentId`, `entryPointId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `tickets_status_idx` ON `tickets`(`status`);

-- AddForeignKey
ALTER TABLE `ticket_types` ADD CONSTRAINT `ticket_types_eventId_fkey` FOREIGN KEY (`eventId`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tickets` ADD CONSTRAINT `tickets_ticketTypeId_fkey` FOREIGN KEY (`ticketTypeId`) REFERENCES `ticket_types`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ticket_scans` ADD CONSTRAINT `ticket_scans_ticketId_fkey` FOREIGN KEY (`ticketId`) REFERENCES `tickets`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ticket_scans` ADD CONSTRAINT `ticket_scans_scannedById_fkey` FOREIGN KEY (`scannedById`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ticket_scans` ADD CONSTRAINT `ticket_scans_entryPointId_fkey` FOREIGN KEY (`entryPointId`) REFERENCES `entry_points`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `entry_points` ADD CONSTRAINT `entry_points_eventId_fkey` FOREIGN KEY (`eventId`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `agent_permissions` ADD CONSTRAINT `agent_permissions_agentId_fkey` FOREIGN KEY (`agentId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `agent_permissions` ADD CONSTRAINT `agent_permissions_entryPointId_fkey` FOREIGN KEY (`entryPointId`) REFERENCES `entry_points`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
