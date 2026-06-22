-- AlterTable: nova role de plataforma (SUPER_ADMIN não pertence a uma pousada)
ALTER TABLE `usuarios` MODIFY COLUMN `role` ENUM('ADMIN', 'RECEPCIONISTA', 'SUPER_ADMIN') NOT NULL DEFAULT 'RECEPCIONISTA';

-- AlterTable: pousadaId passa a ser opcional (usuários SUPER_ADMIN não têm pousada)
ALTER TABLE `usuarios` MODIFY COLUMN `pousadaId` VARCHAR(191) NULL;

-- AlterTable: renomeia INATIVA -> CANCELADA (não havia nenhuma linha usando INATIVA)
ALTER TABLE `pousadas` MODIFY COLUMN `status` ENUM('ATIVA', 'SUSPENSA', 'CANCELADA') NOT NULL DEFAULT 'ATIVA';

-- AlterTable: log de auditoria precisa aceitar a role SUPER_ADMIN no snapshot do ator
ALTER TABLE `logs_auditoria` MODIFY COLUMN `usuarioRole` ENUM('ADMIN', 'RECEPCIONISTA', 'SUPER_ADMIN') NOT NULL;
