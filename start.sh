#!/bin/bash

# 🚀 Script de inicio rápido para SYST
# Este script inicia todos los servicios necesarios

set -e

echo "🚀 Iniciando Sistema SYST..."
echo ""

# Colores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Función para verificar si un comando existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Verificar prerequisitos
echo "📋 Verificando prerequisitos..."

if ! command_exists docker; then
    echo -e "${RED}❌ Docker no está instalado${NC}"
    exit 1
fi

if ! command_exists docker-compose; then
    echo -e "${RED}❌ Docker Compose no está instalado${NC}"
    exit 1
fi

if ! command_exists pnpm; then
    echo -e "${YELLOW}⚠️  pnpm no está instalado. Instalando...${NC}"
    npm install -g pnpm
fi

echo -e "${GREEN}✅ Prerequisitos verificados${NC}"
echo ""

# Verificar archivo .env
if [ ! -f ".env" ]; then
    echo -e "${RED}❌ Archivo .env no encontrado${NC}"
    echo "Por favor crea el archivo .env en la raíz del proyecto"
    echo "Puedes usar .env.example como referencia"
    exit 1
fi

echo -e "${GREEN}✅ Archivo .env encontrado${NC}"
echo ""

# Verificar si las dependencias están instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    pnpm install
    echo -e "${GREEN}✅ Dependencias instaladas${NC}"
    echo ""
fi

# Verificar Prisma Client
if [ ! -d "node_modules/.prisma" ]; then
    echo "🔧 Generando Prisma Client..."
    cd packages/database
    pnpm prisma generate
    cd ../..
    echo -e "${GREEN}✅ Prisma Client generado${NC}"
    echo ""
fi

# Iniciar Docker services
echo "🐳 Iniciando servicios Docker..."
docker-compose up -d postgres redis qdrant

# Esperar a que los servicios estén listos
echo "⏳ Esperando a que los servicios estén listos..."
sleep 5

# Verificar que los contenedores estén corriendo
if ! docker ps | grep -q "syst-postgres"; then
    echo -e "${RED}❌ PostgreSQL no está corriendo${NC}"
    exit 1
fi

if ! docker ps | grep -q "syst-redis"; then
    echo -e "${RED}❌ Redis no está corriendo${NC}"
    exit 1
fi

if ! docker ps | grep -q "syst-qdrant"; then
    echo -e "${RED}❌ Qdrant no está corriendo${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Servicios Docker corriendo${NC}"
echo ""

# Aplicar migraciones si es necesario
echo "🔄 Verificando migraciones de base de datos..."
cd packages/database
if ! pnpm prisma migrate status > /dev/null 2>&1; then
    echo "📝 Aplicando migraciones..."
    pnpm prisma migrate deploy
fi
cd ../..
echo -e "${GREEN}✅ Base de datos lista${NC}"
echo ""

echo -e "${GREEN}✅ Todos los servicios iniciados correctamente${NC}"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📝 Ahora abre 2 terminales adicionales y ejecuta:"
echo ""
echo -e "${YELLOW}Terminal 1 - Backend:${NC}"
echo "  cd apps/backend && pnpm dev"
echo ""
echo -e "${YELLOW}Terminal 2 - Frontend:${NC}"
echo "  cd apps/frontend && pnpm dev"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🌐 URLs de acceso:"
echo "  Frontend:  http://localhost:3000"
echo "  Backend:   http://localhost:3001/api/v1"
echo "  GraphQL:   http://localhost:3001/graphql"
echo "  Qdrant:    http://localhost:6333/dashboard"
echo ""
echo "🔐 Para crear tu usuario, ve a: http://localhost:3000/register"
echo ""
echo "Para detener los servicios Docker, ejecuta:"
echo "  docker-compose down"
echo ""
