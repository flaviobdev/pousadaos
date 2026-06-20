-- AlterTable
ALTER TABLE `pousadas` ADD COLUMN `chavePix` VARCHAR(191) NULL,
    ADD COLUMN `nomeFavorecidoPix` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `reservas` ADD COLUMN `comprovanteSinalUrl` VARCHAR(191) NULL,
    ADD COLUMN `dataPagamentoRestante` DATETIME(3) NULL,
    ADD COLUMN `dataPagamentoSinal` DATETIME(3) NULL,
    ADD COLUMN `formaPagamentoRestante` VARCHAR(191) NULL,
    ADD COLUMN `formaPagamentoSinal` VARCHAR(191) NULL,
    ADD COLUMN `prazoSinal` DATETIME(3) NULL,
    ADD COLUMN `restantePago` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `sinalPago` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `valorRestante` DECIMAL(10, 2) NULL,
    ADD COLUMN `valorSinal` DECIMAL(10, 2) NULL;
