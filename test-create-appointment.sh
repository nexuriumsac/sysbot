#!/bin/bash

# Script de prueba para crear una cita y verificar que aparezca en el frontend
# Uso: ./test-create-appointment.sh

API_URL="http://localhost:3001/api/v1"
BUSINESS_ID="3067f0bf-3913-4475-aa7c-bea2bdf474d3"

echo "🧪 TEST: Crear cita y verificar en frontend"
echo "=========================================="
echo ""

# Verificar que el backend esté corriendo
echo "1️⃣ Verificando que el backend esté corriendo..."
if ! curl -s "$API_URL/health" > /dev/null 2>&1; then
    echo "❌ El backend no está corriendo en $API_URL"
    echo "   Por favor, inicia el backend primero:"
    echo "   cd apps/backend && pnpm dev"
    exit 1
fi
echo "✅ Backend está corriendo"
echo ""

# Necesitamos autenticación para crear una cita
# Por ahora, vamos a crear la cita directamente en la BD usando psql
echo "2️⃣ Creando cita directamente en la base de datos..."
echo ""

# Obtener variables de entorno de .env si existe
if [ -f .env ]; then
    source .env
fi

# Usar variables por defecto si no están en .env
# Las credenciales vienen del docker-compose.yml
DB_HOST=${DATABASE_HOST:-localhost}
DB_PORT=${DATABASE_PORT:-5432}
DB_NAME=${DATABASE_NAME:-syst_db}
DB_USER=${DATABASE_USER:-syst_user}
DB_PASSWORD=${DATABASE_PASSWORD:-syst_password}

# Crear fecha para hoy a las 3 PM
APPOINTMENT_DATE=$(date -u -d "today 15:00:00" +"%Y-%m-%dT%H:%M:%S.000Z" 2>/dev/null || date -u -v15H -v0M -v0S +"%Y-%m-%dT%H:%M:%S.000Z" 2>/dev/null || echo "")

if [ -z "$APPOINTMENT_DATE" ]; then
    # Fallback: usar formato simple
    APPOINTMENT_DATE=$(date +"%Y-%m-%d")"T15:00:00.000Z"
fi

echo "📅 Fecha de cita: $APPOINTMENT_DATE"
echo ""

# Crear la cita usando psql
PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" <<EOF
INSERT INTO appointments (
    id,
    "businessId",
    "customerName",
    "customerPhone",
    "appointmentDate",
    duration,
    specialty,
    status,
    notes,
    "createdAt",
    "updatedAt"
) VALUES (
    gen_random_uuid(),
    '$BUSINESS_ID',
    'Pablo Test',
    '974501998',
    '$APPOINTMENT_DATE'::timestamp,
    60,
    'Neurología',
    'PENDING',
    'Cita de prueba creada automáticamente',
    NOW(),
    NOW()
) RETURNING id, "customerName", "appointmentDate", specialty;
EOF

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ CITA CREADA EXITOSAMENTE"
    echo ""
    echo "🔍 PRÓXIMOS PASOS:"
    echo "1. Abre el frontend en http://localhost:3000"
    echo "2. Ve a la sección de Citas (/appointments)"
    echo "3. Deberías ver la cita creada:"
    echo "   - Cliente: Pablo Test"
    echo "   - Teléfono: 974501998"
    echo "   - Especialidad: Neurología"
    echo "   - Fecha: Hoy a las 3:00 PM"
    echo ""
    echo "4. Si no aparece, verifica:"
    echo "   - Que el businessId coincida: $BUSINESS_ID"
    echo "   - Que el frontend esté cargando citas correctamente"
    echo "   - Revisa la consola del navegador para ver errores"
else
    echo ""
    echo "❌ ERROR al crear la cita"
    echo ""
    echo "Verifica:"
    echo "1. Que PostgreSQL esté corriendo"
    echo "2. Que las credenciales en .env sean correctas"
    echo "3. Que el businessId exista en la BD"
fi

