-- Crear enums adicionales
CREATE TYPE "IndustryType" AS ENUM ('RESTAURANT', 'CLINIC', 'REAL_ESTATE', 'ACADEMY', 'RETAIL', 'SERVICES', 'OTHER');
CREATE TYPE "WhatsAppIntegrationType" AS ENUM ('WHATSAPP_API', 'WHATSAPP_WEB');
CREATE TYPE "MessageDirection" AS ENUM ('INBOUND', 'OUTBOUND');
CREATE TYPE "ContactSource" AS ENUM ('WHATSAPP', 'MANUAL', 'OTHER');
CREATE TYPE "CampaignStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'SENDING', 'SENT', 'FAILED');
CREATE TYPE "MessageStatus" AS ENUM ('PENDING', 'SENT', 'DELIVERED', 'READ', 'FAILED');
CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED');
CREATE TYPE "OrderStatus" AS ENUM ('PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST');
CREATE TYPE "NotificationType" AS ENUM ('APPOINTMENT_REMINDER', 'ORDER_UPDATE', 'PAYMENT_REMINDER', 'GENERAL');
CREATE TYPE "EvidenceType" AS ENUM ('IMAGE', 'VIDEO', 'AUDIO');
CREATE TYPE "EvidenceStatus" AS ENUM ('PENDING', 'REVIEWED', 'ARCHIVED');
CREATE TYPE "PaymentMethod" AS ENUM ('YAPE', 'PLIN', 'TRANSFER', 'CASH', 'OTHER');
CREATE TYPE "PaymentReceiptStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED', 'MANUAL_REVIEW');
CREATE TYPE "CRMProvider" AS ENUM ('META_CRM', 'HUBSPOT', 'SALESFORCE', 'ZOHO', 'PIPEDRIVE', 'MONDAY', 'CUSTOM', 'NONE');
CREATE TYPE "FileType" AS ENUM ('DOCUMENT', 'IMAGE', 'VIDEO', 'AUDIO', 'OTHER');
CREATE TYPE "ConfigScope" AS ENUM ('GLOBAL', 'BUSINESS', 'USER');

-- Actualizar tabla users para que coincida con el schema
DROP TABLE IF EXISTS "User" CASCADE;
CREATE TABLE "users" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    firstName VARCHAR(255),
    lastName VARCHAR(255),
    phone VARCHAR(255),
    role "UserRole" DEFAULT 'BUSINESS_OWNER',
    permissions TEXT[] DEFAULT '{}',
    isActive BOOLEAN DEFAULT true,
    lastLogin TIMESTAMP,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Actualizar tabla SystemConfig
DROP TABLE IF EXISTS "SystemConfig" CASCADE;
CREATE TABLE "system_configs" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    key VARCHAR(255) NOT NULL,
    value TEXT,
    description TEXT,
    isEncrypted BOOLEAN DEFAULT false,
    scope "ConfigScope" DEFAULT 'GLOBAL',
    entityId VARCHAR(255),
    updatedBy VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(key, scope, entityId)
);

-- Crear tabla businesses
CREATE TABLE "businesses" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    industryType "IndustryType",
    categories TEXT[] DEFAULT '{}',
    allowedFeatures TEXT[] DEFAULT '{"CRM", "WHATSAPP", "MESSENGER", "INSTAGRAM"}',
    storageUsed INTEGER DEFAULT 0,
    totalMessagesSent INTEGER DEFAULT 0,
    totalTokensUsed INTEGER DEFAULT 0,
    totalApiCost DECIMAL(10,2) DEFAULT 0,
    monthlyApiBudget DECIMAL(10,2),
    budgetAlertThreshold REAL DEFAULT 0.8,
    phone VARCHAR(255),
    email VARCHAR(255),
    address VARCHAR(255),
    website VARCHAR(255),
    isActive BOOLEAN DEFAULT true,
    planExpiresAt TIMESTAMP,
    canSetDestination BOOLEAN DEFAULT true,
    allowedSocials TEXT[] DEFAULT '{}',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paymentEmail VARCHAR(255),
    paymentGateway VARCHAR(255),
    whatsappNumber VARCHAR(255),
    paymentWebhookUrl VARCHAR(255),
    supportEmail VARCHAR(255),
    supportPhone VARCHAR(255),
    businessHours JSON,
    timezone VARCHAR(255) DEFAULT 'America/Santiago',
    language VARCHAR(255) DEFAULT 'es',
    currency VARCHAR(255) DEFAULT 'CLP',
    emailNotifications BOOLEAN DEFAULT true,
    smsNotifications BOOLEAN DEFAULT false,
    pushNotifications BOOLEAN DEFAULT true,
    dataRetentionDays INTEGER DEFAULT 365,
    allowAnalytics BOOLEAN DEFAULT true,
    shareData BOOLEAN DEFAULT false,
    ownerId VARCHAR(255) NOT NULL REFERENCES "users"(id) ON DELETE CASCADE
);

-- Crear tabla bot_configs
CREATE TABLE "bot_configs" (
    id VARCHAR(36) PRIMARY KEY DEFAULT (gen_random_uuid()),
    welcomeMessage VARCHAR(255) DEFAULT '¡Hola! ¿En qué puedo ayudarte?',
    fallbackMessage VARCHAR(255) DEFAULT 'Un asesor te atenderá pronto.',
    businessHours JSON,
    autoReply BOOLEAN DEFAULT true,
    audioEnabled BOOLEAN DEFAULT false,
    customPrompt TEXT,
    temperature REAL DEFAULT 0.7,
    maxTokens INTEGER DEFAULT 500,
    whatsappMode "WhatsAppIntegrationType" DEFAULT 'WHATSAPP_API',
    whatsappApiEnabled BOOLEAN DEFAULT false,
    whatsappWebEnabled BOOLEAN DEFAULT false,
    whatsappApiKey VARCHAR(255),
    whatsappBusinessId VARCHAR(255),
    whatsappPhoneNumberId VARCHAR(255),
    whatsappWebhookSecret VARCHAR(255),
    whatsappWebNumber VARCHAR(255),
    whatsappWebInstructions TEXT,
    whatsappWebQr TEXT,
    whatsappWebStatus VARCHAR(255),
    whatsappWebSession TEXT,
    reviewerDestination VARCHAR(255),
    emailSenderName VARCHAR(255),
    emailSenderAddress VARCHAR(255),
    smtpHost VARCHAR(255),
    smtpPort INTEGER DEFAULT 587,
    smtpUser VARCHAR(255),
    smtpPassword VARCHAR(255),
    emailDailyQuota INTEGER DEFAULT 200,
    emailDailyQuotaUsed INTEGER DEFAULT 0,
    emailQuotaResetAt TIMESTAMP,
    gmailClientId VARCHAR(255),
    gmailClientSecret VARCHAR(255),
    gmailRefreshToken VARCHAR(255),
    gmailAccessToken VARCHAR(255),
    gmailTokenExpiry TIMESTAMP,
    aiProvider VARCHAR(255) DEFAULT 'OPENAI',
    aiModel VARCHAR(255) DEFAULT 'gpt-4o-mini',
    aiApiKey VARCHAR(255),
    aiTokensUsed INTEGER DEFAULT 0,
    aiBaseUrl VARCHAR(255),
    aiFallbackProvider VARCHAR(255),
    paymentEmail VARCHAR(255),
    paymentEmailPassword VARCHAR(255),
    paymentEmailProvider VARCHAR(255),
    businessLogoFileId VARCHAR(255),
    businessRUC VARCHAR(255),
    businessAddress VARCHAR(255),
    invoicePrefix VARCHAR(255) DEFAULT 'B001-',
    lastInvoiceNumber INTEGER DEFAULT 0,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    businessId VARCHAR(255) UNIQUE NOT NULL REFERENCES "businesses"(id) ON DELETE CASCADE
);

-- Crear índices
CREATE INDEX idx_users_email ON "users"(email);
CREATE INDEX idx_businesses_owner_id ON "businesses"(ownerId);
CREATE INDEX idx_system_configs_key_scope ON "system_configs"(key, scope);
CREATE INDEX idx_system_configs_entity_id ON "system_configs"(entityId);

-- Insertar configuraciones básicas
INSERT INTO "system_configs" (key, value, description) VALUES
    ('ai.enabled', 'true', 'AI functionality enabled'),
    ('ai.provider', 'openai', 'Default AI provider'),
    ('app.name', 'SYST', 'Application name')
ON CONFLICT (key, scope, entityId) DO NOTHING;
