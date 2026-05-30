-- Renombrar tablas para que coincidan exactamente con Prisma @@map
ALTER TABLE "Business" RENAME TO businesses;
ALTER TABLE "BotConfig" RENAME TO bot_configs;
ALTER TABLE "SystemConfig" RENAME TO system_configs;
ALTER TABLE "SystemAlert" RENAME TO system_alerts;
ALTER TABLE "ApiMetric" RENAME TO api_metrics;
ALTER TABLE "CircuitBreaker" RENAME TO circuit_breakers;
ALTER TABLE "AlertRule" RENAME TO alert_rules;
ALTER TABLE "RateLimitRule" RENAME TO rate_limit_rules;
ALTER TABLE "AuditLog" RENAME TO audit_logs;
ALTER TABLE "AdminNotification" RENAME TO admin_notifications;
ALTER TABLE "ApiUsage" RENAME TO api_usage;
