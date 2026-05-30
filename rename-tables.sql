-- Renombrar tablas para que coincidan con Prisma
ALTER TABLE users RENAME TO "User";
ALTER TABLE businesses RENAME TO "Business";
ALTER TABLE bot_configs RENAME TO "BotConfig";
ALTER TABLE system_configs RENAME TO "SystemConfig";
