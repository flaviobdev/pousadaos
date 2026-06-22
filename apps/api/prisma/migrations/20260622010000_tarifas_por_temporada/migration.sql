-- AlterTable: renomeia (preserva os preços já cadastrados) e adiciona o preço de alta temporada
ALTER TABLE `quartos`
  RENAME COLUMN `precoPorNoite` TO `precoBaixaTemporada`;

ALTER TABLE `quartos`
  ADD COLUMN `precoAltaTemporada` DECIMAL(10, 2) NULL;

-- CreateTable
CREATE TABLE `temporadas` (
    `id` VARCHAR(191) NOT NULL,
    `pousadaId` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `tipo` ENUM('ALTA', 'BAIXA') NOT NULL,
    `dataInicio` DATETIME(3) NOT NULL,
    `dataFim` DATETIME(3) NOT NULL,
    `ativa` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `temporadas_pousadaId_idx`(`pousadaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `temporadas` ADD CONSTRAINT `temporadas_pousadaId_fkey` FOREIGN KEY (`pousadaId`) REFERENCES `pousadas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
