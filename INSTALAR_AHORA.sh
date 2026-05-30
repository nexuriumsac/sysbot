#!/bin/bash

# 🚀 Script de instalación de Docker para Kali Linux
# Ejecuta este script con: bash INSTALAR_AHORA.sh

echo "🐳 Instalando Docker en Kali Linux..."
echo "======================================"
echo ""

# Actualizar repositorios
echo "📦 Actualizando repositorios..."
sudo apt update

# Instalar Docker
echo ""
echo "🐳 Instalando Docker..."
sudo apt install -y docker.io

# Instalar Docker Compose
echo ""
echo "🔧 Instalando Docker Compose..."
sudo apt install -y docker-compose

# Habilitar Docker
echo ""
echo "⚙️  Habilitando Docker..."
sudo systemctl enable docker

# Iniciar Docker
echo ""
echo "🚀 Iniciando Docker..."
sudo systemctl start docker

# Verificar instalación
echo ""
echo "✅ Verificando instalación..."
sudo systemctl status docker --no-pager

echo ""
echo "======================================"
echo "✅ Docker instalado correctamente"
echo "======================================"
echo ""
echo "Versión instalada:"
docker --version
docker-compose --version

echo ""
echo "🎯 Siguiente paso:"
echo "   cd /home/bmrx/Desktop/SYSTINF"
echo "   ./INICIO_RAPIDO.sh"
echo ""
