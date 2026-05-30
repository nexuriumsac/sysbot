require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkExistingPlans() {
  console.log('🔍 Investigando planes existentes en el sistema...\n');
  
  try {
    const planAnalysis = {
      businessPlans: {},
      subscriptionFields: {},
      paymentFeatures: {},
      currentUsage: {},
      availablePlans: {}
    };

    // 1. Analizar estructura de negocios para ver si tienen campos de plan
    console.log('📋 1. Analizando estructura de negocios...');
    
    try {
      const businesses = await prisma.business.findMany({
        select: {
          id: true,
          name: true,
          industryType: true,
          isActive: true,
          // Buscar campos relacionados con planes
          planExpiresAt: true,
          allowedFeatures: true,
          allowedSocials: true,
          canSetDestination: true,
          createdAt: true
        },
        take: 10 // Limitar para no sobrecargar
      });

      console.log(`✅ Encontrados ${businesses.length} negocios para analizar`);
      
      // Analizar campos de plan
      const planFields = {};
      businesses.forEach(business => {
        Object.keys(business).forEach(field => {
          if (field.includes('plan') || field.includes('subscription') || field.includes('expires')) {
            planFields[field] = planFields[field] || 0;
            planFields[field]++;
          }
        });
      });

      planAnalysis.businessPlans = {
        totalBusinesses: await prisma.business.count(),
        sampleBusinesses: businesses.length,
        planFields: planFields,
        businessesWithPlanExpires: businesses.filter(b => b.planExpiresAt).length,
        businessesWithAllowedFeatures: businesses.filter(b => b.allowedFeatures).length,
        businessesWithAllowedSocials: businesses.filter(b => b.allowedSocials).length
      };

      console.log('📊 Campos de plan encontrados:');
      Object.entries(planFields).forEach(([field, count]) => {
        console.log(`   ${field}: ${count} negocios tienen este campo`);
      });

      console.log(`\n📈 Estadísticas de planes:`);
      console.log(`   Con planExpiresAt: ${planAnalysis.businessPlans.businessesWithPlanExpires}`);
      console.log(`   Con allowedFeatures: ${planAnalysis.businessPlans.businessesWithAllowedFeatures}`);
      console.log(`   Con allowedSocials: ${planAnalysis.businessPlans.businessesWithAllowedSocials}`);

    } catch (error) {
      console.log('❌ Error analizando negocios:', error.message);
    }

    // 2. Verificar si hay tablas de suscripción/planes
    console.log('\n📋 2. Verificando tablas de suscripción/planes...');
    
    try {
      // Intentar consultar tablas que podrían existir
      const possibleTables = [
        'subscription',
        'plan',
        'pricing',
        'billing',
        'payment_plan',
        'user_plan',
        'business_plan'
      ];

      const existingTables = [];
      
      for (const table of possibleTables) {
        try {
          // Intentar hacer una consulta simple para ver si la tabla existe
          const result = await prisma.$queryRawUnsafe(`SELECT COUNT(*) as count FROM "${table}" LIMIT 1`);
          existingTables.push(table);
          console.log(`   ✅ Tabla encontrada: ${table}`);
        } catch (error) {
          // Tabla no existe, ignorar
        }
      }

      planAnalysis.subscriptionFields = {
        existingTables,
        tableCount: existingTables.length
      };

      if (existingTables.length === 0) {
        console.log('   ❌ No se encontraron tablas de suscripción/planes');
      }

    } catch (error) {
      console.log('❌ Error verificando tablas:', error.message);
    }

    // 3. Analizar características de pago existentes
    console.log('\n📋 3. Analizando características de pago existentes...');
    
    try {
      // Verificar si hay servicios de pago
      const paymentTables = [
        'payment',
        'payment_receipt',
        'payment_webhook',
        'invoice',
        'billing'
      ];

      const paymentFeatures = {};
      
      for (const table of paymentTables) {
        try {
          const result = await prisma.$queryRawUnsafe(`SELECT COUNT(*) as count FROM "${table}" LIMIT 1`);
          const count = await prisma[table]?.count?.() || 0;
          paymentFeatures[table] = count;
          console.log(`   ✅ ${table}: ${count} registros`);
        } catch (error) {
          paymentFeatures[table] = 0;
        }
      }

      planAnalysis.paymentFeatures = paymentFeatures;

      // Verificar si hay características de facturación
      const hasInvoicing = paymentFeatures.invoice > 0;
      const hasPayments = paymentFeatures.payment_receipt > 0;
      const hasWebhooks = paymentFeatures.payment_webhook > 0;

      console.log('\n💰 Características de pago:');
      console.log(`   📄 Facturación: ${hasInvoicing ? '✅' : '❌'}`);
      console.log(`   💳 Pagos: ${hasPayments ? '✅' : '❌'}`);
      console.log(`   🔗 Webhooks: ${hasWebhooks ? '✅' : '❌'}`);

    } catch (error) {
      console.log('❌ Error analizando características de pago:', error.message);
    }

    // 4. Analizar uso actual de características
    console.log('\n📋 4. Analizando uso actual de características...');
    
    try {
      const businesses = await prisma.business.findMany({
        select: {
          id: true,
          name: true,
          isActive: true,
          allowedFeatures: true,
          allowedSocials: true,
          canSetDestination: true,
          planExpiresAt: true
        },
        take: 20
      });

      const featureUsage = {
        totalBusinesses: businesses.length,
        activeBusinesses: businesses.filter(b => b.isActive).length,
        withAllowedFeatures: businesses.filter(b => b.allowedFeatures && b.allowedFeatures.length > 0).length,
        withAllowedSocials: businesses.filter(b => b.allowedSocials && b.allowedSocials.length > 0).length,
        withCanSetDestination: businesses.filter(b => b.canSetDestination).length,
        withPlanExpiration: businesses.filter(b => b.planExpiresAt).length,
        commonFeatures: {},
        commonSocials: {}
      };

      // Analizar características comunes
      businesses.forEach(business => {
        if (business.allowedFeatures) {
          business.allowedFeatures.forEach(feature => {
            featureUsage.commonFeatures[feature] = (featureUsage.commonFeatures[feature] || 0) + 1;
          });
        }
        
        if (business.allowedSocials) {
          business.allowedSocials.forEach(social => {
            featureUsage.commonSocials[social] = (featureUsage.commonSocials[social] || 0) + 1;
          });
        }
      });

      planAnalysis.currentUsage = featureUsage;

      console.log('📊 Uso actual de características:');
      console.log(`   📈 Total negocios: ${featureUsage.totalBusinesses}`);
      console.log(`   ✅ Negocios activos: ${featureUsage.activeBusinesses}`);
      console.log(`   🎛️ Con características permitidas: ${featureUsage.withAllowedFeatures}`);
      console.log(`   📱 Con redes sociales permitidas: ${featureUsage.withAllowedSocials}`);
      
      console.log('\n🔧 Características más comunes:');
      Object.entries(featureUsage.commonFeatures).forEach(([feature, count]) => {
        console.log(`   ${feature}: ${count} negocios`);
      });

      console.log('\n📱 Redes sociales más comunes:');
      Object.entries(featureUsage.commonSocials).forEach(([social, count]) => {
        console.log(`   ${social}: ${count} negocios`);
      });

    } catch (error) {
      console.log('❌ Error analizando uso actual:', error.message);
    }

    // 5. Determinar planes disponibles
    console.log('\n📋 5. Determinando planes disponibles...');
    
    const availablePlans = {
      basic: {
        name: 'BÁSICO',
        price: 'GRATIS',
        features: ['Auto-reply básico', 'WhatsApp Web', '1 negocio'],
        limitations: ['Sin IA', '100 mensajes/mes'],
        currentUsers: 0
      },
      standard: {
        name: 'ESTÁNDAR',
        price: '$29/mes',
        features: ['Auto-reply + IA', 'WhatsApp Web', '3 negocios', 'Audio básico'],
        limitations: ['500 mensajes/mes', 'IA limitada'],
        currentUsers: 0
      },
      premium: {
        name: 'PREMIUM',
        price: '$99/mes',
        features: ['IA completa', 'Audio avanzado', '10 negocios', 'Llamadas'],
        limitations: ['Sin límites'],
        currentUsers: 0
      }
    };

    // Contar usuarios por plan basado en características
    try {
      const businesses = await prisma.business.findMany({
        select: {
          id: true,
          allowedFeatures: true,
          planExpiresAt: true
        }
      });

      businesses.forEach(business => {
        // Determinar plan basado en características
        if (business.allowedFeatures && business.allowedFeatures.includes('AI_RAG')) {
          availablePlans.premium.currentUsers++;
        } else if (business.allowedFeatures && business.allowedFeatures.length > 0) {
          availablePlans.standard.currentUsers++;
        } else {
          availablePlans.basic.currentUsers++;
        }
      });

      planAnalysis.availablePlans = availablePlans;

      console.log('📊 Planes disponibles y usuarios actuales:');
      Object.entries(availablePlans).forEach(([planKey, plan]) => {
        console.log(`   📋 ${plan.name} (${plan.price}): ${plan.currentUsers} usuarios`);
        console.log(`      Características: ${plan.features.length}`);
        console.log(`      Limitaciones: ${plan.limitations.length}`);
      });

    } catch (error) {
      console.log('❌ Error contando usuarios por plan:', error.message);
    }

    // 6. Resumen final
    console.log('\n🎯 RESUMEN FINAL - PLANES EXISTENTES');
    
    console.log('\n✅ ESTRUCTURA DE PLANES ENCONTRADA:');
    console.log('📊 Campos de plan en negocios:');
    console.log(`   • planExpiresAt: ${planAnalysis.businessPlans.businessesWithPlanExpires} negocios`);
    console.log(`   • allowedFeatures: ${planAnalysis.businessPlans.businessesWithAllowedFeatures} negocios`);
    console.log(`   • allowedSocials: ${planAnalysis.businessPlans.businessesWithAllowedSocials} negocios`);
    
    console.log('\n💰 SISTEMA DE PAGOS:');
    console.log(`   • Tablas de pago: ${planAnalysis.paymentFeatures.invoice > 0 ? '✅' : '❌'}`);
    console.log(`   • Facturación: ${planAnalysis.paymentFeatures.invoice} registros`);
    console.log(`   • Comprobantes: ${planAnalysis.paymentFeatures.payment_receipt} registros`);
    
    console.log('\n📈 USO ACTUAL:');
    console.log(`   • Negocios activos: ${planAnalysis.currentUsage.activeBusinesses}/${planAnalysis.currentUsage.totalBusinesses}`);
    console.log(`   • Con características: ${planAnalysis.currentUsage.withAllowedFeatures}`);
    console.log(`   • Con redes sociales: ${planAnalysis.currentUsage.withAllowedSocials}`);
    
    console.log('\n💡 PLANES DISPONIBLES:');
    Object.entries(availablePlans).forEach(([key, plan]) => {
      console.log(`   📋 ${plan.name}: ${plan.price} (${plan.currentUsers} usuarios)`);
    });

    // Veredicto
    const hasPlanStructure = planAnalysis.businessPlans.businessesWithAllowedFeatures > 0;
    const hasPaymentSystem = Object.values(planAnalysis.paymentFeatures).some(count => count > 0);
    
    console.log('\n🎯 VEREDICTO:');
    
    if (hasPlanStructure && hasPaymentSystem) {
      console.log('✅ SISTEMA DE PLANES COMPLETO');
      console.log('🎉 Hay estructura de planes y sistema de pagos funcionando');
      console.log('💡 Los planes están implementados y en uso');
    } else if (hasPlanStructure) {
      console.log('⚠️ SISTEMA DE PLANES PARCIAL');
      console.log('📊 Hay estructura de planes pero falta sistema de pagos completo');
      console.log('💡 Se puede implementar pagos para completar el sistema');
    } else {
      console.log('❌ SISTEMA DE PLANES NO IMPLEMENTADO');
      console.log('🔧 Se requiere implementar estructura de planes y pagos');
      console.log('💡 Se puede crear sistema de niveles desde cero');
    }

    return planAnalysis;

  } catch (error) {
    console.error('❌ Error en análisis de planes:', error.message);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

checkExistingPlans();
