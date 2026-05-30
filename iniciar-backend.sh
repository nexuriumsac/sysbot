#!/bin/bash

# Script para iniciar el backend SYST
# Este script verifica Docker y luego inicia el backend

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🚀 Iniciando Backend SYST...${NC}"
echo ""

# Verificar si Docker está corriendo
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker no está corriendo o no tienes permisos${NC}"
    echo ""
    echo "Ejecuta estos comandos:"
    echo "  sudo systemctl start docker"
    echo "  sudo usermod -aG docker $USER"
    echo "  # Luego cierra sesión y vuelve a iniciar sesión"
    echo ""
    echo "O inicia Docker manualmente:"
    echo "  sudo docker-compose up -d postgres redis qdrant"
    exit 1
fi

# Verificar si los contenedores están corriendo
if ! docker ps | grep -q "syst-postgres"; then
    echo -e "${YELLOW}⚠️  Servicios Docker no están corriendo${NC}"
    echo "Iniciando servicios Docker..."
    cd "$(dirname "$0")"
    docker-compose up -d postgres redis qdrant
    echo "Esperando a que los servicios estén listos..."
    sleep 5
fi

# Verificar que los servicios estén listos
if ! docker ps | grep -q "syst-postgres"; then
    echo -e "${RED}❌ No se pudieron iniciar los servicios Docker${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Servicios Docker corriendo${NC}"
echo ""

# Ir al directorio del backend
cd "$(dirname "$0")/apps/backend"

echo "Iniciando backend en modo desarrollo (sin verificación de tipos)..."
echo ""

# Iniciar el backend
pnpm dev:nocheck



























