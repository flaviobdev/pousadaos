-- CreateTable
CREATE TABLE `bloqueios_externos` (
    `id` VARCHAR(191) NOT NULL,
    `quartoId` VARCHAR(191) NOT NULL,
    `pousadaId` VARCHAR(191) NOT NULL,
    `dataInicio` DATETIME(3) NOT NULL,
    `dataFim` DATETIME(3) NOT NULL,
    `origem` ENUM('BOOKING', 'AIRBNB', 'OUTRO_CANAL', 'MANUTENCAO', 'USO_PROPRIO') NOT NULL,
    `observacao` VARCHAR(191) NULL,
    `criadoPor` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `bloqueios_externos_pousadaId_idx`(`pousadaId`),
    INDEX `bloqueios_externos_quartoId_idx`(`quartoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `bloqueios_externos` ADD CONSTRAINT `bloqueios_externos_quartoId_fkey` FOREIGN KEY (`quartoId`) REFERENCES `quartos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bloqueios_externos` ADD CONSTRAINT `bloqueios_externos_pousadaId_fkey` FOREIGN KEY (`pousadaId`) REFERENCES `pousadas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
