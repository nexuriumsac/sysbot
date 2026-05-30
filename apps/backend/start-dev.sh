#!/bin/bash

# Script para iniciar el backend sin verificación de tipos
cd /home/bmrx/Desktop/SYSTINF/apps/backend

echo "🚀 Iniciando backend SYST..."
echo ""

# Compilar con ts-node sin verificación de tipos
pnpm exec ts-node --transpile-only -r tsconfig-paths/register src/main.ts
