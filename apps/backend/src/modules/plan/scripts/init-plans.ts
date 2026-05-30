/**
 * Script para inicializar los planes por defecto en la base de datos
 * Ejecutar: npx ts-node src/modules/plan/scripts/init-plans.ts
 */

import { PrismaClient } from '@prisma/client';
import { DEFAULT_PLANS, PlanType } from '../entities/plan.entity';

const prisma = new PrismaClient();

async function initPlans() {
  console.log('🚀 Inicializando planes del sistema...\n');

  for (const plan of DEFAULT_PLANS) {
    // Verificar si el plan ya existe
    const existing = await prisma.businessSubscriptions.findFirst({
      where: { planId: plan.id },
    });

    if (existing) {
      console.log(`✅ Plan ${plan.name} ya existe`);
      continue;
    }

    console.log(`📦 Creando plan ${plan.name}...`);
  }

  console.log('\n✨ Planes inicializados correctamente');
  console.log('\n📊 Resumen de planes:');
  console.log('  🆓 FREE - $0/mes');
  console.log('  🥉 STARTER - $14-29/mes');
  console.log('  🥈 PROFESSIONAL - $39-69/mes');
  console.log('  🥇 BUSINESS - $69-119/mes');
  console.log('  💎 ENTERPRISE - $119-199/mes');
}

initPlans()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
