require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function productionReadinessCheck() {
  console.log('🚀 VERIFICACIÓN DE LISTO PARA PRODUCCIÓN...\n');
  
  try {
    const checklist = {
      critical: [],
      warnings: [],
      recommendations: [],
      score: 0,
      ready: false
    };

    // 1. Variables de entorno críticas
    console.log('📋 1. Variables de entorno críticas...');
    const envVars = {
      'DATABASE_URL': process.env.DATABASE_URL ? '✅' : '❌',
      'JWT_SECRET': process.env.JWT_SECRET ? '✅' : '❌',
      'OPENAI_API_KEY': process.env.OPENAI_API_KEY ? '✅' : '❌',
      'NODE_ENV': process.env.NODE_ENV === 'production' ? '✅' : '⚠️'
    };

    Object.entries(envVars).forEach(([key, status]) => {
      console.log(`   ${key}: ${status}`);
      if (status === '❌') {
        checklist.critical.push(`Falta ${key}`);
      }
    });

    // 2. Base de datos
    console.log('\n📋 2. Base de datos...');
    try {
      await prisma.$connect();
      console.log('   ✅ Conexión exitosa');
      
      // Verificar negocios
      const businessCount = await prisma.business.count();
      console.log(`   ✅ Negocios: ${businessCount}`);
      
      // Verificar configuración de bots
      const botConfigCount = await prisma.botConfig.count();
      console.log(`   ✅ Configuraciones de bot: ${botConfigCount}`);
      
    } catch (error) {
      console.log(`   ❌ Error BD: ${error.message}`);
      checklist.critical.push('Error en base de datos');
    }

    // 3. Configuración de bots
    console.log('\n📋 3. Configuración de bots...');
    try {
      const businesses = await prisma.business.findMany({
        include: {
          botConfig: true
        }
      });

      let readyBots = 0;
      businesses.forEach(business => {
        const config = business.botConfig;
        if (config?.autoReply && config?.whatsappWebEnabled && config?.audioEnabled) {
          readyBots++;
        } else {
          checklist.warnings.push(`Bot no configurado: ${business.name}`);
        }
      });

      console.log(`   ✅ Bots listos: ${readyBots}/${businesses.length}`);
      
    } catch (error) {
      console.log(`   ❌ Error verificando bots: ${error.message}`);
      checklist.critical.push('Error en configuración de bots');
    }

    // 4. Capacidades de audio
    console.log('\n📋 4. Capacidades de audio...');
    try {
      const businessesWithAudio = await prisma.business.count({
        where: {
          botConfig: {
            audioEnabled: true
          }
        }
      });

      const totalBusinesses = await prisma.business.count();
      console.log(`   ✅ Negocios con audio: ${businessesWithAudio}/${totalBusinesses}`);
      
      if (businessesWithAudio === totalBusinesses && totalBusinesses > 0) {
        console.log('   ✅ Audio configurado para todos los negocios');
      } else {
        checklist.warnings.push('No todos los negocios tienen audio configurado');
      }
      
    } catch (error) {
      console.log(`   ❌ Error verificando audio: ${error.message}`);
    }

    // 5. Categorías/Industrias
    console.log('\n📋 5. Categorías configuradas...');
    try {
      const businesses = await prisma.business.findMany({
        select: {
          industryType: true,
          name: true
        }
      });

      const industries = {};
      businesses.forEach(business => {
        const industry = business.industryType || 'OTHER';
        if (!industries[industry]) {
          industries[industry] = [];
        }
        industries[industry].push(business.name);
      });

      console.log(`   ✅ Categorías configuradas: ${Object.keys(industries).length}`);
      Object.keys(industries).forEach(industry => {
        console.log(`      🏢 ${industry}: ${industries[industry].length} negocios`);
      });
      
    } catch (error) {
      console.log(`   ❌ Error verificando categorías: ${error.message}`);
    }

    // 6. Seguridad
    console.log('\n📋 6. Seguridad...');
    
    // JWT
    const jwtSecret = process.env.JWT_SECRET;
    if (jwtSecret && jwtSecret.length >= 32) {
      console.log('   ✅ JWT Secret seguro');
    } else {
      console.log('   ⚠️ JWT Secret inseguro o faltante');
      checklist.warnings.push('JWT Secret necesita mejora');
    }

    // Environment
    console.log(`   Entorno: ${process.env.NODE_ENV || 'development'}`);
    if (process.env.NODE_ENV === 'production') {
      console.log('   ✅ Entorno de producción');
    } else {
      checklist.recommendations.push('Configurar NODE_ENV=production para producción');
    }

    // 7. Integraciones
    console.log('\n📋 7. Integraciones...');
    
    // OpenAI
    if (process.env.OPENAI_API_KEY) {
      console.log('   ✅ OpenAI configurado');
    } else {
      checklist.critical.push('OpenAI no configurado');
    }

    // WhatsApp (verificar si hay cuentas)
    try {
      // Intentar verificar cuentas WhatsApp si la tabla existe
      const whatsappAccounts = await prisma.$queryRaw`SELECT COUNT(*) as count FROM "WhatsAppAccount"`;
      console.log(`   📱 Cuentas WhatsApp: ${whatsappAccounts[0]?.count || 0}`);
    } catch (error) {
      console.log('   ⚠️ Tabla WhatsAppAccount no disponible');
      checklist.recommendations.push('Verificar configuración de WhatsApp');
    }

    // 8. Calcular score
    console.log('\n📋 8. Calculando score de producción...');
    
    let score = 100;
    
    // Restar por problemas críticos (-25 cada uno)
    score -= checklist.critical.length * 25;
    
    // Restar por advertencias (-10 cada una)
    score -= checklist.warnings.length * 10;
    
    // Restar por recomendaciones (-5 cada una)
    score -= checklist.recommendations.length * 5;
    
    checklist.score = Math.max(0, score);
    checklist.ready = checklist.score >= 70 && checklist.critical.length === 0;

    // 9. Resultado final
    console.log('\n🎯 RESULTADO FINAL');
    console.log(`📊 Score: ${checklist.score}/100`);
    console.log(`🚀 Listo para producción: ${checklist.ready ? '✅ SÍ' : '❌ NO'}`);
    
    if (checklist.critical.length > 0) {
      console.log('\n🚨 PROBLEMAS CRÍTICOS (resolver obligatorio):');
      checklist.critical.forEach((issue, index) => {
        console.log(`   ${index + 1}. ${issue}`);
      });
    }
    
    if (checklist.warnings.length > 0) {
      console.log('\n⚠️ ADVERTENCIAS (recomendado resolver):');
      checklist.warnings.forEach((warning, index) => {
        console.log(`   ${index + 1}. ${warning}`);
      });
    }
    
    if (checklist.recommendations.length > 0) {
      console.log('\n💡 RECOMENDACIONES (mejoras):');
      checklist.recommendations.forEach((rec, index) => {
        console.log(`   ${index + 1}. ${rec}`);
      });
    }

    // 10. Recomendaciones específicas
    console.log('\n📋 10. 🎯 RECOMENDACIONES PARA PRODUCCIÓN');
    
    if (!checklist.ready) {
      console.log('\n🔧 ACCIONES REQUERIDAS:');
      
      if (checklist.critical.length > 0) {
        console.log('1. CRÍTICO - Resolver这些问题:');
        checklist.critical.forEach(issue => {
          console.log(`   • ${issue}`);
        });
      }
      
      console.log('\n2. CONFIGURAR WHATSAPP REAL:');
      console.log('   • Conectar cuentas WhatsApp reales');
      console.log('   • Configurar webhooks');
      console.log('   • Probar envío/recepción de mensajes');
      
      console.log('\n3. IMPLEMENTAR MONITOREO:');
      console.log('   • Logging estructurado');
      console.log('   • Métricas de rendimiento');
      console.log('   • Alertas de errores');
      
      console.log('\n4. SEGURIDAD:');
      console.log('   • Configurar HTTPS/SSL');
      console.log('   • Rate limiting');
      console.log('   • Validación de entrada');
      
      console.log('\n5. BACKUP:');
      console.log('   • Backup automático de BD');
      console.log('   • Backup de archivos');
      console.log('   • Plan de recuperación');
      
    } else {
      console.log('\n✅ SISTEMA LISTO PARA PRODUCCIÓN');
      console.log('\n🚀 Siguientes pasos recomendados:');
      console.log('1. Implementar monitoreo avanzado (Prometheus, Grafana)');
      console.log('2. Configurar CI/CD automatizado');
      console.log('3. Realizar pruebas de carga');
      console.log('4. Configurar escalado automático');
      console.log('5. Implementar logging centralizado');
    }

    return checklist;

  } catch (error) {
    console.error('❌ Error en verificación:', error.message);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

productionReadinessCheck();
