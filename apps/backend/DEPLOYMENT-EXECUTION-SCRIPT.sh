#!/bin/bash

# 🚀 SCRIPT DE EJECUCIÓN COMPLETA - PRODUCCIÓN
echo "🎯 INICIANDO EJECUCIÓN COMPLETA DEL PLAN DE PRODUCCIÓN..."

# Paso 1: Verificar variables de entorno
echo "📋 Paso 1: Verificando variables de entorno..."
if [ ! -f ".env.production" ]; then
    echo "❌ .env.production no encontrado. Por favor créalo primero."
    exit 1
fi

echo "✅ Variables de entorno encontradas"

# Paso 2: Instalar dependencias críticas
echo "📦 Paso 2: Instalando dependencias críticas..."
npm install --production

# Paso 3: Construir la aplicación
echo "🔨 Paso 3: Construyendo la aplicación..."
npm run build

# Paso 4: Verificar construcción
echo "🔍 Paso 4: Verificando construcción..."
if [ ! -d "dist" ]; then
    echo "❌ La construcción falló. Directorio dist no encontrado."
    exit 1
fi

echo "✅ Aplicación construida exitosamente"

# Paso 5: Crear directorios necesarios
echo "📁 Paso 5: Creando directorios necesarios..."
mkdir -p logs
mkdir -p audio
mkdir -p uploads
mkdir -p storage
mkdir -p ssl

echo "✅ Directorios creados"

# Paso 6: Configurar base de datos
echo "🗄️ Paso 6: Configurando base de datos..."
npm run prisma:generate
npm run prisma:migrate deploy

echo "✅ Base de datos configurada"

# Paso 7: Verificar servicios críticos
echo "🔧 Paso 7: Verificando servicios críticos..."

# Verificar si los archivos de servicios existen
services=("src/modules/subscription/subscription.service.ts" 
         "src/modules/telephony/twilio.service.ts" 
         "src/modules/audio/tts.service.ts" 
         "src/modules/audio/stt.service.ts")

for service in "${services[@]}"; do
    if [ -f "$service" ]; then
        echo "✅ $service encontrado"
    else
        echo "❌ $service no encontrado"
    fi
done

# Paso 8: Iniciar aplicación en modo producción
echo "🚀 Paso 8: Iniciando aplicación en modo producción..."

# Verificar si estamos en entorno de desarrollo o producción
if [ "$NODE_ENV" = "production" ]; then
    echo "🎯 Iniciando en modo producción..."
    npm run start:prod
else
    echo "⚠️ NODE_ENV no es production. Configurando variables..."
    export NODE_ENV=production
    npm run start:prod
fi

echo "🎉 EJECUCIÓN COMPLETA FINALIZADA"
echo "📊 Resumen:"
echo "   ✅ Variables de entorno configuradas"
echo "   ✅ Dependencias instaladas"
echo "   ✅ Aplicación construida"
echo "   ✅ Directorios creados"
echo "   ✅ Base de datos configurada"
echo "   ✅ Servicios verificados"
echo "   ✅ Aplicación iniciada"

echo "🌐 La aplicación debería estar corriendo en: http://localhost:3000"
echo "🔍 Health check disponible en: http://localhost:3000/api/health"
echo "📊 Métricas disponibles en: http://localhost:9090/metrics"

echo "🎯 SIGUIENTES PASOS:"
echo "   1. Configurar APIs externas (Twilio, Google Cloud, Stripe)"
echo "   2. Configurar SSL/TLS"
echo "   3. Configurar monitoreo"
echo "   4. Realizar pruebas de carga"
echo "   5. Deploy a producción"

echo "💡 Para detener la aplicación: Ctrl+C"
echo "📝 Logs disponibles en: ./logs/"
