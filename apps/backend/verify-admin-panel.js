require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function verifyAdminPanel() {
  console.log('🔍 Verificando panel de administración para activación de audio/llamadas por rubro...\n');
  
  try {
    const verification = {
      frontendComponents: {},
      backendEndpoints: {},
      missingFeatures: [],
      recommendations: []
    };

    // 1. Verificar componentes del frontend
    console.log('📋 1. Verificando componentes del panel de administración...');
    
    const frontendPath = path.join(__dirname, '../frontend/src');
    
    // Buscar componentes de administración
    const adminComponents = [
      'components/admin/business-features-dialog.tsx',
      'components/dashboard/IndustryManagementDashboard.tsx',
      'components/ai/AIConfigPanel.tsx',
      'components/social/settings-panel.tsx'
    ];
    
    adminComponents.forEach(component => {
      const fullPath = path.join(frontendPath, component);
      if (fs.existsSync(fullPath)) {
        verification.frontendComponents[component] = '✅ Existe';
        
        // Verificar si tiene controles de audio/llamadas
        const content = fs.readFileSync(fullPath, 'utf8');
        const hasAudioControls = content.includes('audio') || content.includes('Audio');
        const hasCallControls = content.includes('call') || content.includes('Call') || content.includes('llamada');
        const hasSwitchControls = content.includes('Switch') || content.includes('toggle');
        
        if (hasAudioControls) {
          verification.frontendComponents[component] += ' 🎵 Con audio';
        }
        if (hasCallControls) {
          verification.frontendComponents[component] += ' 📞 Con llamadas';
        }
        if (hasSwitchControls) {
          verification.frontendComponents[component] += ' 🔄 Con switches';
        }
      } else {
        verification.frontendComponents[component] = '❌ No existe';
      }
    });

    console.log('📊 Componentes del frontend:');
    Object.entries(verification.frontendComponents).forEach(([component, status]) => {
      console.log(`   ${status}: ${component}`);
    });

    // 2. Verificar endpoints del backend para administración
    console.log('\n📋 2. Verificando endpoints del backend...');
    
    const backendPath = path.join(__dirname, 'src/modules');
    
    // Buscar controladores y servicios
    const adminModules = [
      'business/business.controller.ts',
      'business/business.service.ts',
      'ai/ai.controller.ts',
      'ai/ai.service.ts'
    ];
    
    adminModules.forEach(module => {
      const fullPath = path.join(backendPath, module);
      if (fs.existsSync(fullPath)) {
        verification.backendEndpoints[module] = '✅ Existe';
        
        // Verificar endpoints de configuración
        const content = fs.readFileSync(fullPath, 'utf8');
        const hasConfigEndpoints = content.includes('botConfig') || content.includes('updateBotConfig');
        const hasAudioEndpoints = content.includes('audioEnabled') || content.includes('audio');
        const hasIndustryEndpoints = content.includes('industryType') || content.includes('industry');
        
        if (hasConfigEndpoints) {
          verification.backendEndpoints[module] += ' ⚙️ Con config';
        }
        if (hasAudioEndpoints) {
          verification.backendEndpoints[module] += ' 🎵 Con audio';
        }
        if (hasIndustryEndpoints) {
          verification.backendEndpoints[module] += ' 🏢 Con industria';
        }
      } else {
        verification.backendEndpoints[module] = '❌ No existe';
      }
    });

    console.log('📊 Módulos del backend:');
    Object.entries(verification.backendEndpoints).forEach(([module, status]) => {
      console.log(`   ${status}: ${module}`);
    });

    // 3. Verificar configuración actual en la base de datos
    console.log('\n📋 3. Verificando configuración actual en la base de datos...');
    
    try {
      const businesses = await prisma.business.findMany({
        include: {
          botConfig: true
        }
      });

      // Agrupar por industria
      const industries = {};
      businesses.forEach(business => {
        const industry = business.industryType || 'OTHER';
        if (!industries[industry]) {
          industries[industry] = [];
        }
        industries[industry].push(business);
      });

      console.log('📊 Configuración actual por industria:');
      Object.keys(industries).forEach(industry => {
        const businessesInIndustry = industries[industry];
        const withAudio = businessesInIndustry.filter(b => b.botConfig?.audioEnabled).length;
        const withAutoReply = businessesInIndustry.filter(b => b.botConfig?.autoReply).length;
        const withWhatsApp = businessesInIndustry.filter(b => b.botConfig?.whatsappWebEnabled).length;
        
        console.log(`\n🏢 ${industry}:`);
        console.log(`   Negocios: ${businessesInIndustry.length}`);
        console.log(`   Con audio: ${withAudio}/${businessesInIndustry.length}`);
        console.log(`   Con auto-reply: ${withAutoReply}/${businessesInIndustry.length}`);
        console.log(`   Con WhatsApp: ${withWhatsApp}/${businessesInIndustry.length}`);
        
        // Verificar si todos tienen la misma configuración
        const allSameAudio = withAudio === businessesInIndustry.length;
        const allSameAutoReply = withAutoReply === businessesInIndustry.length;
        
        if (!allSameAudio || !allSameAutoReply) {
          verification.missingFeatures.push(`${industry}: Configuración inconsistente`);
        }
      });

    } catch (dbError) {
      console.log('❌ Error verificando base de datos:', dbError.message);
      verification.missingFeatures.push('Error accediendo a configuración de negocios');
    }

    // 4. Verificar si hay endpoints para activar/desactivar por industria
    console.log('\n📋 4. Verificando endpoints de control por industria...');
    
    try {
      // Verificar business.service.ts para funciones de activación por industria
      const businessServicePath = path.join(backendPath, 'business/business.service.ts');
      if (fs.existsSync(businessServicePath)) {
        const content = fs.readFileSync(businessServicePath, 'utf8');
        
        const hasIndustryFunctions = content.includes('industryType') && content.includes('update');
        const hasBulkUpdate = content.includes('updateMany') || content.includes('bulk');
        const hasAudioToggle = content.includes('audioEnabled') && content.includes('update');
        
        if (hasIndustryFunctions) {
          verification.backendEndpoints['business.service.ts'] += ' 🏢 Funciones por industria';
        }
        if (hasBulkUpdate) {
          verification.backendEndpoints['business.service.ts'] += ' 📊 Actualización masiva';
        }
        if (hasAudioToggle) {
          verification.backendEndpoints['business.service.ts'] += ' 🎵 Toggle audio';
        }
        
        if (!hasIndustryFunctions || !hasAudioToggle) {
          verification.missingFeatures.push('Faltan funciones para activar audio por industria');
        }
      }

    } catch (error) {
      console.log('❌ Error verificando endpoints:', error.message);
    }

    // 5. Identificar funcionalidades faltantes
    console.log('\n📋 5. Identificando funcionalidades faltantes...');
    
    // Verificar si hay componentes para activar audio por industria
    const hasIndustryAudioControls = Object.values(verification.frontendComponents).some(status => 
      status.includes('audio') && status.includes('switch')
    );

    if (!hasIndustryAudioControls) {
      verification.missingFeatures.push('❌ No hay controles para activar audio por industria en el frontend');
    }

    // Verificar si hay endpoints para activar audio por industria
    const hasIndustryAudioEndpoints = Object.values(verification.backendEndpoints).some(status => 
      status.includes('audio') && status.includes('industria')
    );

    if (!hasIndustryAudioEndpoints) {
      verification.missingFeatures.push('❌ No hay endpoints para activar audio por industria en el backend');
    }

    // Verificar si hay controles para llamadas
    const hasCallControls = Object.values(verification.frontendComponents).some(status => 
      status.includes('llamada') || status.includes('call')
    );

    if (!hasCallControls) {
      verification.missingFeatures.push('❌ No hay controles para llamadas en el frontend');
    }

    // 6. Generar recomendaciones
    console.log('\n📋 6. Generando recomendaciones...');
    
    if (verification.missingFeatures.length > 0) {
      verification.recommendations.push('🔧 Se requiere implementar panel de administración por industria');
      verification.recommendations.push('🎵 Agregar controles para activar/desactivar audio por rubro');
      verification.recommendations.push('📞 Agregar controles para activar/desactivar llamadas por rubro');
      verification.recommendations.push('🏢 Crear vista de administración por categorías');
      verification.recommendations.push('🔄 Implementar switches para activación masiva por industria');
    }

    // 7. Reporte final
    console.log('\n🎯 REPORTE FINAL - PANEL DE ADMINISTRACIÓN');
    
    console.log('\n📊 Estado actual:');
    console.log(`   Componentes frontend: ${Object.keys(verification.frontendComponents).length}`);
    console.log(`   Módulos backend: ${Object.keys(verification.backendEndpoints).length}`);
    console.log(`   Funcionalidades faltantes: ${verification.missingFeatures.length}`);
    
    if (verification.missingFeatures.length > 0) {
      console.log('\n🚨 FUNCIONALIDADES FALTANTES:');
      verification.missingFeatures.forEach((missing, index) => {
        console.log(`   ${index + 1}. ${missing}`);
      });
      
      console.log('\n💡 RECOMENDACIONES PARA IMPLEMENTAR:');
      verification.recommendations.forEach((rec, index) => {
        console.log(`   ${index + 1}. ${rec}`);
      });
      
      console.log('\n🔧 ACCIONES REQUERIDAS:');
      console.log('1. Crear componente AdminIndustryPanel.tsx');
      console.log('2. Agregar endpoints en business.controller.ts para activación por industria');
      console.log('3. Implementar funciones en business.service.ts para actualización masiva');
      console.log('4. Agregar controles Switch para audio y llamadas por industria');
      console.log('5. Crear vista de administración de servicios por rubro');
      
    } else {
      console.log('\n✅ PANEL DE ADMINISTRACIÓN COMPLETO');
      console.log('🎉 Todas las funcionalidades están implementadas');
    }

    return verification;

  } catch (error) {
    console.error('❌ Error en verificación:', error.message);
    return null;
  } finally {
    await prisma.$disconnect();
  }
}

verifyAdminPanel();
