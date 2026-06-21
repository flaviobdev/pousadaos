-- AlterTable
ALTER TABLE `pousadas` ADD COLUMN `cicloCobranca` ENUM('MENSAL', 'ANUAL') NOT NULL DEFAULT 'MENSAL';
