#!/bin/bash

# Script completo: Inicia servicios y prueba autenticación

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🚀 INICIANDO Y PROBANDO SISTEMA SYST${NC}"
echo "=========================================="
echo ""

# Verificar Docker
echo -e "${YELLOW}1. Verificando Docker...${NC}"
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker no está corriendo${NC}"
    echo "Inicia Docker con: sudo systemctl start docker"
    exit 1
fi

# Verificar contenedores
if ! docker ps | grep -q "syst-postgres"; then
    echo -e "${YELLOW}   Iniciando servicios Docker...${NC}"
    cd "$(dirname "$0")"
    docker-compose up -d postgres redis qdrant
    echo -e "${YELLOW}   Esperando a que los servicios estén listos...${NC}"
    sleep 8
fi

if docker ps | grep -q "syst-postgres"; then
    echo -e "${GREEN}   ✅ Docker servicios corriendo${NC}"
else
    echo -e "${RED}   ❌ No se pudieron iniciar los servicios Docker${NC}"
    exit 1
fi

# Verificar backend
echo ""
echo -e "${YELLOW}2. Verificando backend...${NC}"
if curl -s http://localhost:3001/api/v1 > /dev/null 2>&1; then
    echo -e "${GREEN}   ✅ Backend ya está corriendo${NC}"
else
    echo -e "${YELLOW}   El backend no está corriendo${NC}"
    echo -e "${YELLOW}   Por favor, inicia el backend en otra terminal:${NC}"
    echo "   cd apps/backend && pnpm dev:nocheck"
    echo ""
    echo -e "${YELLOW}   Esperando 10 segundos para que inicies el backend...${NC}"
    sleep 10
    
    # Verificar de nuevo
    if ! curl -s http://localhost:3001/api/v1 > /dev/null 2>&1; then
        echo -e "${RED}   ❌ Backend aún no está corriendo${NC}"
        echo ""
        echo "Por favor, inicia el backend manualmente:"
        echo "  cd apps/backend"
        echo "  pnpm dev:nocheck"
        echo ""
        echo "Luego ejecuta este script de nuevo:"
        echo "  ./test-auth.sh"
        exit 1
    fi
    echo -e "${GREEN}   ✅ Backend está corriendo${NC}"
fi

# Ejecutar pruebas
echo ""
echo -e "${BLUE}3. Ejecutando pruebas de autenticación...${NC}"
echo ""
cd "$(dirname "$0")"
./test-auth.sh



























