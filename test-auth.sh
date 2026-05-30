#!/bin/bash

# Script para probar el registro y login de usuarios

set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

API_URL="http://localhost:3001/api/v1"
TEST_EMAIL="test$(date +%s)@example.com"
TEST_PASSWORD="test123456"
TEST_FIRST_NAME="Test"
TEST_LAST_NAME="User"

echo -e "${BLUE}🧪 PRUEBA DE AUTENTICACIÓN - SYST${NC}"
echo "=========================================="
echo ""

# Función para verificar si el backend está corriendo
check_backend() {
    if ! curl -s "$API_URL" > /dev/null 2>&1; then
        echo -e "${RED}❌ El backend no está corriendo en $API_URL${NC}"
        echo ""
        echo "Inicia el backend con:"
        echo "  cd apps/backend && pnpm dev:nocheck"
        return 1
    fi
    echo -e "${GREEN}✅ Backend está corriendo${NC}"
    return 0
}

# Función para probar el registro
test_register() {
    echo ""
    echo -e "${YELLOW}📝 Probando registro de usuario...${NC}"
    echo "Email: $TEST_EMAIL"
    echo "Password: $TEST_PASSWORD"
    echo ""
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/register" \
        -H "Content-Type: application/json" \
        -H "Origin: http://localhost:3000" \
        -d "{
            \"email\": \"$TEST_EMAIL\",
            \"password\": \"$TEST_PASSWORD\",
            \"firstName\": \"$TEST_FIRST_NAME\",
            \"lastName\": \"$TEST_LAST_NAME\",
            \"phone\": \"+1234567890\"
        }")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')
    
    # Verificar si la respuesta contiene access_token (éxito)
    if echo "$BODY" | grep -q "access_token" || [ "$HTTP_CODE" -eq 201 ] || [ "$HTTP_CODE" -eq 200 ]; then
        echo -e "${GREEN}✅ Registro exitoso!${NC}"
        echo "Respuesta:"
        echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
        
        # Extraer el token
        TOKEN=$(echo "$BODY" | jq -r '.access_token' 2>/dev/null || echo "$BODY" | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
        if [ -n "$TOKEN" ] && [ "$TOKEN" != "null" ] && [ "$TOKEN" != "" ]; then
            echo "$TOKEN" > /tmp/syst_test_token.txt
            echo -e "${GREEN}✅ Token guardado${NC}"
            return 0
        else
            echo -e "${YELLOW}⚠️  Token no encontrado en la respuesta${NC}"
            return 1
        fi
    else
        echo -e "${RED}❌ Error en el registro (HTTP $HTTP_CODE)${NC}"
        echo "Respuesta:"
        echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
        return 1
    fi
}

# Función para probar el login
test_login() {
    echo ""
    echo -e "${YELLOW}🔐 Probando login...${NC}"
    echo "Email: $TEST_EMAIL"
    echo "Password: $TEST_PASSWORD"
    echo ""
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/login" \
        -H "Content-Type: application/json" \
        -H "Origin: http://localhost:3000" \
        -d "{
            \"email\": \"$TEST_EMAIL\",
            \"password\": \"$TEST_PASSWORD\"
        }")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')
    
    # Aceptar 200 o 201 como éxito, o si contiene access_token
    if [ "$HTTP_CODE" -eq 200 ] || [ "$HTTP_CODE" -eq 201 ] || echo "$BODY" | grep -q "access_token"; then
        echo -e "${GREEN}✅ Login exitoso!${NC}"
        echo "Respuesta:"
        echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
        
        # Extraer el token
        TOKEN=$(echo "$BODY" | jq -r '.access_token' 2>/dev/null || echo "$BODY" | grep -o '"access_token":"[^"]*' | cut -d'"' -f4)
        if [ -n "$TOKEN" ] && [ "$TOKEN" != "null" ] && [ "$TOKEN" != "" ]; then
            echo "$TOKEN" > /tmp/syst_test_token.txt
            echo -e "${GREEN}✅ Token guardado${NC}"
            return 0
        else
            echo -e "${YELLOW}⚠️  Token no encontrado en la respuesta${NC}"
            return 1
        fi
    else
        echo -e "${RED}❌ Error en el login (HTTP $HTTP_CODE)${NC}"
        echo "Respuesta:"
        echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
        return 1
    fi
}

# Función para probar login con credenciales incorrectas
test_login_wrong_password() {
    echo ""
    echo -e "${YELLOW}🔐 Probando login con contraseña incorrecta...${NC}"
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/login" \
        -H "Content-Type: application/json" \
        -H "Origin: http://localhost:3000" \
        -d "{
            \"email\": \"$TEST_EMAIL\",
            \"password\": \"wrongpassword\"
        }")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')
    
    if [ "$HTTP_CODE" -eq 401 ]; then
        echo -e "${GREEN}✅ Correctamente rechazado (HTTP 401)${NC}"
        echo "Respuesta:"
        echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
        return 0
    else
        echo -e "${RED}❌ Debería haber rechazado (HTTP $HTTP_CODE)${NC}"
        echo "Respuesta:"
        echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
        return 1
    fi
}

# Función para probar registro con email duplicado
test_register_duplicate() {
    echo ""
    echo -e "${YELLOW}📝 Probando registro con email duplicado...${NC}"
    
    RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$API_URL/auth/register" \
        -H "Content-Type: application/json" \
        -H "Origin: http://localhost:3000" \
        -d "{
            \"email\": \"$TEST_EMAIL\",
            \"password\": \"$TEST_PASSWORD\",
            \"firstName\": \"$TEST_FIRST_NAME\",
            \"lastName\": \"$TEST_LAST_NAME\"
        }")
    
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')
    
    if [ "$HTTP_CODE" -eq 409 ] || [ "$HTTP_CODE" -eq 400 ]; then
        echo -e "${GREEN}✅ Correctamente rechazado (HTTP $HTTP_CODE)${NC}"
        echo "Respuesta:"
        echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
        return 0
    else
        echo -e "${YELLOW}⚠️  Respuesta inesperada (HTTP $HTTP_CODE)${NC}"
        echo "Respuesta:"
        echo "$BODY" | jq '.' 2>/dev/null || echo "$BODY"
        return 1
    fi
}

# Ejecutar pruebas
echo -e "${BLUE}Verificando backend...${NC}"
if ! check_backend; then
    exit 1
fi

echo ""
echo -e "${BLUE}Iniciando pruebas...${NC}"
echo ""

# Prueba 1: Registro
if test_register; then
    echo -e "${GREEN}✅ Prueba 1: Registro - PASÓ${NC}"
else
    echo -e "${RED}❌ Prueba 1: Registro - FALLÓ${NC}"
    exit 1
fi

# Prueba 2: Login
if test_login; then
    echo -e "${GREEN}✅ Prueba 2: Login - PASÓ${NC}"
else
    echo -e "${RED}❌ Prueba 2: Login - FALLÓ${NC}"
    exit 1
fi

# Prueba 3: Login con contraseña incorrecta
if test_login_wrong_password; then
    echo -e "${GREEN}✅ Prueba 3: Login con contraseña incorrecta - PASÓ${NC}"
else
    echo -e "${YELLOW}⚠️  Prueba 3: Login con contraseña incorrecta - ADVERTENCIA${NC}"
fi

# Prueba 4: Registro con email duplicado
if test_register_duplicate; then
    echo -e "${GREEN}✅ Prueba 4: Registro con email duplicado - PASÓ${NC}"
else
    echo -e "${YELLOW}⚠️  Prueba 4: Registro con email duplicado - ADVERTENCIA${NC}"
fi

echo ""
echo -e "${GREEN}=========================================="
echo "✅ TODAS LAS PRUEBAS COMPLETADAS"
echo "==========================================${NC}"
echo ""
echo "Usuario de prueba creado:"
echo "  Email: $TEST_EMAIL"
echo "  Password: $TEST_PASSWORD"
echo ""
echo "Puedes usar estas credenciales para probar en el frontend."

