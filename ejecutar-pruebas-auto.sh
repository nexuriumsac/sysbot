#!/bin/bash

# Script automático para iniciar servicios y ejecutar pruebas

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

cd "$(dirname "$0")"

echo -e "${BLUE}🚀 INICIANDO SISTEMA Y EJECUTANDO PRUEBAS AUTOMÁTICAS${NC}"
echo "=================================================="
echo ""

# Función para verificar Docker
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        echo -e "${RED}❌ Docker no está corriendo o no tienes permisos${NC}"
        echo ""
        echo "Intenta:"
        echo "  sudo systemctl start docker"
        echo "  sudo usermod -aG docker $USER"
        return 1
    fi
    return 0
}

# Función para iniciar Docker
start_docker() {
    echo -e "${YELLOW}📦 Iniciando servicios Docker...${NC}"
    
    # Intentar sin sudo primero
    if docker-compose up -d postgres redis qdrant 2>/dev/null; then
        echo -e "${GREEN}✅ Docker servicios iniciados${NC}"
        return 0
    fi
    
    # Si falla, intentar con sudo
    echo -e "${YELLOW}   Intentando con sudo...${NC}"
    if sudo docker-compose up -d postgres redis qdrant 2>/dev/null; then
        echo -e "${GREEN}✅ Docker servicios iniciados (con sudo)${NC}"
        return 0
    fi
    
    echo -e "${RED}❌ No se pudieron iniciar los servicios Docker${NC}"
    return 1
}

# Función para verificar servicios Docker
verify_docker() {
    local count=$(docker ps --format "{{.Names}}" 2>/dev/null | grep -E "(syst-postgres|syst-redis|syst-qdrant)" | wc -l)
    if [ "$count" -ge 3 ]; then
        echo -e "${GREEN}✅ Todos los servicios Docker están corriendo ($count/3)${NC}"
        return 0
    else
        echo -e "${YELLOW}⚠️  Algunos servicios Docker no están corriendo ($count/3)${NC}"
        return 1
    fi
}

# Función para iniciar backend
start_backend() {
    echo ""
    echo -e "${YELLOW}🔧 Iniciando backend...${NC}"
    
    cd apps/backend
    
    # Verificar si ya está corriendo
    if curl -s http://localhost:3001/api/v1 > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend ya está corriendo${NC}"
        cd ../..
        return 0
    fi
    
    # Iniciar en background
    pnpm dev:nocheck > /tmp/backend.log 2>&1 &
    BACKEND_PID=$!
    echo $BACKEND_PID > /tmp/backend.pid
    echo -e "${YELLOW}   Backend iniciando (PID: $BACKEND_PID)...${NC}"
    
    cd ../..
    
    # Esperar a que el backend esté listo
    echo -e "${YELLOW}   Esperando a que el backend esté listo...${NC}"
    for i in {1..30}; do
        if curl -s http://localhost:3001/api/v1 > /dev/null 2>&1; then
            echo -e "${GREEN}✅ Backend está corriendo y respondiendo${NC}"
            return 0
        fi
        sleep 2
        echo -n "."
    done
    echo ""
    echo -e "${RED}❌ El backend no respondió a tiempo${NC}"
    echo "Revisa los logs: tail -f /tmp/backend.log"
    return 1
}

# Función para ejecutar pruebas
run_tests() {
    echo ""
    echo -e "${BLUE}🧪 Ejecutando pruebas de autenticación...${NC}"
    echo ""
    
    if [ -f "./test-auth.sh" ]; then
        ./test-auth.sh
        return $?
    else
        echo -e "${RED}❌ Script de pruebas no encontrado${NC}"
        return 1
    fi
}

# Función de limpieza
cleanup() {
    echo ""
    echo -e "${YELLOW}🧹 Limpiando...${NC}"
    
    if [ -f /tmp/backend.pid ]; then
        BACKEND_PID=$(cat /tmp/backend.pid)
        if ps -p $BACKEND_PID > /dev/null 2>&1; then
            echo -e "${YELLOW}   Deteniendo backend (PID: $BACKEND_PID)...${NC}"
            kill $BACKEND_PID 2>/dev/null || true
            sleep 2
            kill -9 $BACKEND_PID 2>/dev/null || true
        fi
        rm -f /tmp/backend.pid
    fi
    
    echo -e "${GREEN}✅ Limpieza completada${NC}"
}

# Trap para limpieza al salir
trap cleanup EXIT INT TERM

# Ejecutar pasos
echo -e "${BLUE}Paso 1: Verificando Docker...${NC}"
if ! check_docker; then
    exit 1
fi

echo ""
echo -e "${BLUE}Paso 2: Verificando servicios Docker...${NC}"
DOCKER_COUNT=$(docker ps --format "{{.Names}}" 2>/dev/null | grep -E "(syst-postgres|syst-redis|syst-qdrant)" | wc -l)

if [ "$DOCKER_COUNT" -lt 3 ]; then
    if ! start_docker; then
        exit 1
    fi
    echo -e "${YELLOW}   Esperando a que los servicios estén listos...${NC}"
    sleep 8
else
    echo -e "${GREEN}✅ Servicios Docker ya están corriendo${NC}"
fi

if ! verify_docker; then
    echo -e "${YELLOW}⚠️  Continuando de todas formas...${NC}"
fi

echo ""
echo -e "${BLUE}Paso 3: Iniciando backend...${NC}"
if ! start_backend; then
    exit 1
fi

echo ""
echo -e "${BLUE}Paso 4: Ejecutando pruebas...${NC}"
if ! run_tests; then
    echo ""
    echo -e "${RED}❌ Algunas pruebas fallaron${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}=================================================="
echo "✅ TODAS LAS PRUEBAS COMPLETADAS EXITOSAMENTE"
echo "==================================================${NC}"
echo ""
echo -e "${YELLOW}Nota: El backend seguirá corriendo en background${NC}"
echo "Para detenerlo: kill \$(cat /tmp/backend.pid)"
echo ""



























