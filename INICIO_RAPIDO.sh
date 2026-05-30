#!/bin/bash

# 🚀 Script de inicio rápido para SYST
# Ejecuta este script después de instalar Docker

set -e

echo "🚀 SISTEMA SYST - Inicio Rápido"
echo "================================"
echo ""

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

# Verificar Docker
echo "📋 Verificando Docker..."
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker no está instalado${NC}"
    echo ""
    echo "Por favor instala Docker primero:"
    echo "  sudo apt install -y docker.io docker-compose"
    echo "  sudo systemctl enable docker --now"
    echo ""
    echo "O sigue las instrucciones en: INSTALAR_DOCKER_KALI.md"
    exit 1
fi

if ! sudo systemctl is-active --quiet docker; then
    echo -e "${YELLOW}⚠️  Docker no está corriendo. Iniciando...${NC}"
    sudo systemctl start docker
    sleep 2
fi

echo -e "${GREEN}✅ Docker está corriendo${NC}"
echo ""

# Verificar archivo .env
echo "📋 Verificando archivo .env..."
if [ ! -f ".env" ]; then
    echo -e "${RED}❌ Archivo .env no encontrado${NC}"
    echo ""
    echo "Creando archivo .env con configuración por defecto..."
    cat > .env << 'EOF'
# DATABASE
DATABASE_URL=postgresql://syst_user:syst_password_2024@localhost:5432/syst_db

# REDIS
REDIS_HOST=localhost
REDIS_PORT=6379

# QDRANT
QDRANT_URL=http://localhost:6333

# OPENAI (Reemplaza con tu API key real)
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# WHATSAPP (Opcional para desarrollo)
WHATSAPP_API_URL=https://graph.facebook.com
WHATSAPP_API_TOKEN=EAAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_BUSINESS_ACCOUNT_ID=123456789012345
WHATSAPP_VERIFY_TOKEN=mi_token_secreto_2024

# JWT
JWT_SECRET=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
JWT_EXPIRES_IN=7d

# FRONTEND
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_WS_URL=ws://localhost:3001

# BACKEND
PORT=3001
NODE_ENV=development
EOF
    echo -e "${GREEN}✅ Archivo .env creado${NC}"
else
    echo -e "${GREEN}✅ Archivo .env encontrado${NC}"
fi
echo ""

# Verificar pnpm
echo "📋 Verificando pnpm..."
if ! command -v pnpm &> /dev/null; then
    echo -e "${YELLOW}⚠️  pnpm no está instalado. Instalando...${NC}"
    npm install -g pnpm
fi
echo -e "${GREEN}✅ pnpm disponible${NC}"
echo ""

# Instalar dependencias si es necesario
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    pnpm install
    echo -e "${GREEN}✅ Dependencias instaladas${NC}"
    echo ""
fi

# Generar Prisma Client si es necesario
if [ ! -d "node_modules/.prisma" ]; then
    echo "🔧 Generando Prisma Client..."
    cd packages/database
    pnpm prisma generate
    cd ../..
    echo -e "${GREEN}✅ Prisma Client generado${NC}"
    echo ""
fi

# Iniciar servicios Docker
echo "🐳 Iniciando servicios Docker..."
docker-compose up -d postgres redis qdrant

echo "⏳ Esperando a que los servicios estén listos..."
sleep 8

# Verificar contenedores
if ! docker ps | grep -q "syst-postgres"; then
    echo -e "${RED}❌ PostgreSQL no está corriendo${NC}"
    echo "Ejecuta: docker-compose logs postgres"
    exit 1
fi

if ! docker ps | grep -q "syst-redis"; then
    echo -e "${RED}❌ Redis no está corriendo${NC}"
    echo "Ejecuta: docker-compose logs redis"
    exit 1
fi

if ! docker ps | grep -q "syst-qdrant"; then
    echo -e "${RED}❌ Qdrant no está corriendo${NC}"
    echo "Ejecuta: docker-compose logs qdrant"
    exit 1
fi

echo -e "${GREEN}✅ Todos los servicios Docker están corriendo${NC}"
echo ""

# Aplicar migraciones
echo "🔄 Aplicando migraciones de base de datos..."
cd packages/database
if pnpm prisma migrate deploy 2>/dev/null; then
    echo -e "${GREEN}✅ Migraciones aplicadas${NC}"
else
    echo -e "${YELLOW}⚠️  Aplicando migraciones en modo dev...${NC}"
    pnpm prisma migrate dev --name init
fi
cd ../..
echo ""

echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✅ SERVICIOS INICIADOS CORRECTAMENTE${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${BLUE}📝 Ahora abre 2 terminales adicionales:${NC}"
echo ""
echo -e "${YELLOW}Terminal 1 - Backend:${NC}"
echo "  cd /home/bmrx/Desktop/SYSTINF/apps/backend"
echo "  pnpm dev"
echo ""
echo -e "${YELLOW}Terminal 2 - Frontend:${NC}"
echo "  cd /home/bmrx/Desktop/SYSTINF/apps/frontend"
echo "  pnpm dev"
echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "${BLUE}🌐 URLs de acceso:${NC}"
echo "  Frontend:  http://localhost:3000"
echo "  Backend:   http://localhost:3001/api/v1"
echo "  GraphQL:   http://localhost:3001/graphql"
echo "  Qdrant:    http://localhost:6333/dashboard"
echo ""
echo -e "${BLUE}🔐 Para crear tu usuario:${NC}"
echo "  http://localhost:3000/register"
echo ""
echo -e "${BLUE}🛑 Para detener servicios:${NC}"
echo "  docker-compose down"
echo ""
