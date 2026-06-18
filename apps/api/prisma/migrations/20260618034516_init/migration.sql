-- CreateTable
CREATE TABLE `pousadas` (
    `id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `telefone` VARCHAR(191) NOT NULL,
    `cidade` VARCHAR(191) NOT NULL,
    `estado` VARCHAR(191) NOT NULL,
    `cep` VARCHAR(191) NOT NULL,
    `endereco` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `pousadas_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `usuarios` (
    `id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `senhaHash` VARCHAR(191) NOT NULL,
    `role` ENUM('ADMIN', 'RECEPCIONISTA') NOT NULL DEFAULT 'RECEPCIONISTA',
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `pousadaId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `usuarios_email_key`(`email`),
    INDEX `usuarios_pousadaId_idx`(`pousadaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `quartos` (
    `id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `descricao` VARCHAR(191) NULL,
    `tipo` ENUM('STANDARD', 'LUXO', 'SUITE_MASTER') NOT NULL,
    `capacidade` INTEGER NOT NULL,
    `precoPorNoite` DECIMAL(10, 2) NOT NULL,
    `status` ENUM('LIVRE', 'OCUPADO', 'LIMPEZA', 'MANUTENCAO') NOT NULL DEFAULT 'LIVRE',
    `amenidades` JSON NOT NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `pousadaId` VARCHAR(191) NOT NULL,

    INDEX `quartos_pousadaId_idx`(`pousadaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `hospedes` (
    `id` VARCHAR(191) NOT NULL,
    `nome` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `telefone` VARCHAR(191) NOT NULL,
    `cpf` VARCHAR(191) NULL,
    `observacoes` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `pousadaId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `hospedes_cpf_key`(`cpf`),
    INDEX `hospedes_pousadaId_idx`(`pousadaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reservas` (
    `id` VARCHAR(191) NOT NULL,
    `dataEntrada` DATETIME(3) NOT NULL,
    `dataSaida` DATETIME(3) NOT NULL,
    `numeroHospedes` INTEGER NOT NULL,
    `status` ENUM('CONFIRMADA', 'HOSPEDADO', 'FINALIZADA', 'CANCELADA') NOT NULL DEFAULT 'CONFIRMADA',
    `canal` ENUM('DIRETO', 'BOOKING', 'AIRBNB', 'WHATSAPP', 'TELEFONE', 'OUTRO') NOT NULL,
    `pagamento` ENUM('PENDENTE', 'PAGO_PARCIAL', 'PAGO', 'CANCELADO') NOT NULL DEFAULT 'PENDENTE',
    `valorTotal` DECIMAL(10, 2) NOT NULL,
    `observacoes` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `quartoId` VARCHAR(191) NOT NULL,
    `hospedeId` VARCHAR(191) NOT NULL,
    `pousadaId` VARCHAR(191) NOT NULL,

    INDEX `reservas_pousadaId_idx`(`pousadaId`),
    INDEX `reservas_quartoId_idx`(`quartoId`),
    INDEX `reservas_hospedeId_idx`(`hospedeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `usuarios` ADD CONSTRAINT `usuarios_pousadaId_fkey` FOREIGN KEY (`pousadaId`) REFERENCES `pousadas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `quartos` ADD CONSTRAINT `quartos_pousadaId_fkey` FOREIGN KEY (`pousadaId`) REFERENCES `pousadas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `hospedes` ADD CONSTRAINT `hospedes_pousadaId_fkey` FOREIGN KEY (`pousadaId`) REFERENCES `pousadas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reservas` ADD CONSTRAINT `reservas_quartoId_fkey` FOREIGN KEY (`quartoId`) REFERENCES `quartos`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reservas` ADD CONSTRAINT `reservas_hospedeId_fkey` FOREIGN KEY (`hospedeId`) REFERENCES `hospedes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reservas` ADD CONSTRAINT `reservas_pousadaId_fkey` FOREIGN KEY (`pousadaId`) REFERENCES `pousadas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
