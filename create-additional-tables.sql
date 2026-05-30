-- Crear tablas adicionales que faltan según el schema de Prisma

-- Tabla SystemAlert
CREATE TABLE "SystemAlert" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    type VARCHAR(255) NOT NULL,
    severity VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSON,
    resolved BOOLEAN DEFAULT false,
    resolvedAt TIMESTAMP,
    resolvedBy VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla ApiMetric
CREATE TABLE "ApiMetric" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    endpoint VARCHAR(255) NOT NULL,
    method VARCHAR(255) NOT NULL,
    responseTime INTEGER NOT NULL,
    statusCode INTEGER NOT NULL,
    userId VARCHAR(255),
    businessId VARCHAR(255),
    userAgent VARCHAR(255),
    ipAddress VARCHAR(255),
    errorMessage TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla CircuitBreaker
CREATE TABLE "CircuitBreaker" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    service VARCHAR(255) UNIQUE NOT NULL,
    state VARCHAR(255) NOT NULL,
    failureCount INTEGER DEFAULT 0,
    successCount INTEGER DEFAULT 0,
    totalRequests INTEGER DEFAULT 0,
    totalFailures INTEGER DEFAULT 0,
    lastFailureTime TIMESTAMP,
    nextRetryTime TIMESTAMP,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla AlertRule
CREATE TABLE "AlertRule" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    name VARCHAR(255) NOT NULL,
    condition VARCHAR(255) NOT NULL,
    threshold REAL NOT NULL,
    severity VARCHAR(255) NOT NULL,
    enabled BOOLEAN DEFAULT true,
    cooldownMs INTEGER NOT NULL,
    lastTriggered TIMESTAMP,
    channels TEXT[] DEFAULT '{}',
    recipients TEXT[] DEFAULT '{}',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla RateLimitRule
CREATE TABLE "RateLimitRule" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    endpoint VARCHAR(255) NOT NULL,
    method VARCHAR(255) NOT NULL,
    limit INTEGER NOT NULL,
    windowMs INTEGER NOT NULL,
    userRoles TEXT[] DEFAULT '{}',
    businessPlans TEXT[] DEFAULT '{}',
    blockDurationMs INTEGER,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla AuditLog
CREATE TABLE "AuditLog" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    action VARCHAR(255) NOT NULL,
    targetId VARCHAR(255) NOT NULL,
    targetType VARCHAR(255) NOT NULL,
    details JSON,
    performedBy VARCHAR(255) NOT NULL,
    ipAddress VARCHAR(255),
    userAgent VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla AdminNotification
CREATE TABLE "AdminNotification" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(255) NOT NULL,
    targetRole "UserRole",
    isRead BOOLEAN DEFAULT false,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expiresAt TIMESTAMP,
    mediaUrl VARCHAR(255),
    mediaType VARCHAR(255)
);

-- Tabla ApiUsage
CREATE TABLE "ApiUsage" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    businessId VARCHAR(255) NOT NULL,
    provider VARCHAR(255) NOT NULL,
    model VARCHAR(255),
    endpoint VARCHAR(255),
    tokensUsed INTEGER NOT NULL,
    cost DECIMAL(10,2) DEFAULT 0,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Crear índices
CREATE INDEX idx_system_alert_type ON "SystemAlert"(type);
CREATE INDEX idx_system_alert_severity ON "SystemAlert"(severity);
CREATE INDEX idx_system_alert_resolved ON "SystemAlert"(resolved);

CREATE INDEX idx_api_metric_endpoint ON "ApiMetric"(endpoint);
CREATE INDEX idx_api_metric_status_code ON "ApiMetric"(statusCode);
CREATE INDEX idx_api_metric_timestamp ON "ApiMetric"(timestamp);
CREATE INDEX idx_api_metric_business_id ON "ApiMetric"(businessId);

CREATE INDEX idx_circuit_breaker_service ON "CircuitBreaker"(service);
CREATE INDEX idx_circuit_breaker_state ON "CircuitBreaker"(state);

CREATE INDEX idx_alert_rule_enabled ON "AlertRule"(enabled);
CREATE INDEX idx_alert_rule_severity ON "AlertRule"(severity);

CREATE INDEX idx_rate_limit_rule_endpoint ON "RateLimitRule"(endpoint);
CREATE INDEX idx_rate_limit_rule_method ON "RateLimitRule"(method);

CREATE INDEX idx_audit_log_performed_by ON "AuditLog"(performedBy);
CREATE INDEX idx_audit_log_action ON "AuditLog"(action);

CREATE INDEX idx_api_usage_business_id ON "ApiUsage"(businessId);
CREATE INDEX idx_api_usage_provider ON "ApiUsage"(provider);
CREATE INDEX idx_api_usage_timestamp ON "ApiUsage"(timestamp);
