-- DropIndex
DROP INDEX `usuarios_email_key` ON `usuarios`;

-- CreateIndex
CREATE UNIQUE INDEX `usuarios_pousadaId_email_key` ON `usuarios`(`pousadaId`, `email`);

