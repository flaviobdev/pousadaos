/*
  Warnings:

  - Added the required column `usuarioRole` to the `logs_auditoria` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `logs_auditoria` ADD COLUMN `usuarioRole` ENUM('ADMIN', 'RECEPCIONISTA') NOT NULL;
