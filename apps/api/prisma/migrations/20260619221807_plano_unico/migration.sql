-- Plano único de lançamento: substitui ESSENCIAL/PROFISSIONAL/PREMIUM por um único valor (UNICO).

-- Passo 1: amplia o enum para incluir o novo valor sem perder os existentes.
ALTER TABLE `pousadas` MODIFY COLUMN `plano` ENUM('ESSENCIAL', 'PROFISSIONAL', 'PREMIUM', 'UNICO') NOT NULL DEFAULT 'PROFISSIONAL';

-- Passo 2: migra todas as pousadas existentes para o plano único.
UPDATE `pousadas` SET `plano` = 'UNICO';

-- Passo 3: restringe o enum ao valor único, já com o novo default.
ALTER TABLE `pousadas` MODIFY COLUMN `plano` ENUM('UNICO') NOT NULL DEFAULT 'UNICO';
