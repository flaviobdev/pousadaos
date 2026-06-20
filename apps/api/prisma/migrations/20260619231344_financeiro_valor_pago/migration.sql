-- AlterTable
ALTER TABLE `reservas` ADD COLUMN `valorPago` DECIMAL(10, 2) NULL,
    ADD COLUMN `historicoValor` JSON NULL;
