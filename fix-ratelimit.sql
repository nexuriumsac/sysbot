-- Crear tabla RateLimitRule con sintaxis correcta
CREATE TABLE "RateLimitRule" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    endpoint VARCHAR(255) NOT NULL,
    method VARCHAR(255) NOT NULL,
    "limit" INTEGER NOT NULL,
    windowMs INTEGER NOT NULL,
    userRoles TEXT[] DEFAULT '{}',
    businessPlans TEXT[] DEFAULT '{}',
    blockDurationMs INTEGER,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear índices para RateLimitRule
CREATE INDEX idx_rate_limit_rule_endpoint ON "RateLimitRule"(endpoint);
CREATE INDEX idx_rate_limit_rule_method ON "RateLimitRule"(method);
