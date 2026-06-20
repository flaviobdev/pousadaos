/*
  Warnings:

  - You are about to alter the column `metodo` on the `pagamentos` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(8))`.

*/
-- AlterTable
ALTER TABLE `pagamentos` MODIFY `metodo` ENUM('CARTAO_CREDITO', 'PIX', 'BOLETO') NOT NULL;
