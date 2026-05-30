// 🔍 VERIFICACIÓN ULTIMA Y EXHAUSTIVA DEL SISTEMA
// Verificación absolutamente completa de CADA componente

const fs = require('fs');
const path = require('path');

// Colores para consola
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  purple: '\x1b[35m',
  orange: '\x1b[38;5;208m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log('\n' + '='.repeat(80));
  log(`🔍 ${title}`, 'bold');
  console.log('='.repeat(80));
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green');
}

function logError(message) {
  log(`❌ ${message}`, 'red');
}

function logWarning(message) {
  log(`⚠️ ${message}`, 'yellow');
}

function logInfo(message) {
  log(`ℹ️ ${message}`, 'blue');
}

// Escaneo ultra-profundo
function ultraDeepScan(rootDir, maxDepth = 8) {
  const results = {
    files: [],
    directories: [],
    stats: {
      totalFiles: 0,
      totalDirectories: 0,
      totalSize: 0,
      extensions: {},
      largestFiles: [],
      deepestPath: null,
      maxDepth: 0
    }
  };

  function scanRecursive(currentDir, currentDepth = 0) {
    if (currentDepth > maxDepth) return;

    try {
      const items = fs.readdirSync(currentDir);

      for (const item of items) {
        const fullPath = path.join(currentDir, item);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
          results.directories.push({
            name: item,
            path: fullPath,
            depth: currentDepth,
            size: 0,
            fileCount: 0
          });
          results.stats.totalDirectories++;
          results.stats.maxDepth = Math.max(results.stats.maxDepth, currentDepth);

          scanRecursive(fullPath, currentDepth + 1);
        } else {
          const relativePath = fullPath.replace(rootDir, '');
          const extension = path.extname(item).toLowerCase();
          const size = stat.size;

          results.files.push({
            name: item,
            path: fullPath,
            relativePath: relativePath,
            size: size,
            extension: extension,
            depth: currentDepth,
            modified: stat.mtime,
            created: stat.birthtime
          });

          results.stats.totalFiles++;
          results.stats.totalSize += size;

          // Track extensions
          results.stats.extensions[extension] = (results.stats.extensions[extension] || 0) + 1;

          // Track largest files
          results.stats.largestFiles.push({ name: item, path: relativePath, size });
          results.stats.largestFiles.sort((a, b) => b.size - a.size);
          results.stats.largestFiles = results.stats.largestFiles.slice(0, 20);

          // Track deepest path
          if (currentDepth > (results.stats.deepestPath?.depth || 0)) {
            results.stats.deepestPath = { path: relativePath, depth: currentDepth };
          }
        }
      }
    } catch (error) {
      // Ignorar errores de permisos
    }
  }

  scanRecursive(rootDir);
  return results;
}

// Análisis de código fuente
function analyzeSourceCode(files) {
  const analysis = {
    typescript: { files: 0, lines: 0, classes: 0, interfaces: 0, enums: 0, functions: 0, imports: 0, exports: 0 },
    javascript: { files: 0, lines: 0, functions: 0, imports: 0, exports: 0 },
    json: { files: 0, size: 0 },
    markdown: { files: 0, lines: 0, words: 0 },
    config: { files: 0, types: [] },
    tests: { files: 0, types: [] },
    documentation: { files: 0, types: [] },
    security: { files: 0, types: [] },
    database: { files: 0, types: [] },
    frontend: { files: 0, types: [] },
    backend: { files: 0, types: [] },
    deployment: { files: 0, types: [] }
  };

  files.forEach(file => {
    try {
      const content = fs.readFileSync(file.path, 'utf8');
      const lines = content.split('\n').length;

      if (file.extension === '.ts') {
        analysis.typescript.files++;
        analysis.typescript.lines += lines;
        
        // Count patterns
        analysis.typescript.classes += (content.match(/class\s+\w+/g) || []).length;
        analysis.typescript.interfaces += (content.match(/interface\s+\w+/g) || []).length;
        analysis.typescript.enums += (content.match(/enum\s+\w+/g) || []).length;
        analysis.typescript.functions += (content.match(/(?:async\s+)?(?:public|private|protected)?\s+\w+\s*\(/g) || []).length;
        analysis.typescript.imports += (content.match(/import\s+.+from/g) || []).length;
        analysis.typescript.exports += (content.match(/export\s+/g) || []).length;

        // Categorize TypeScript files
        if (file.relativePath.includes('/test/') || file.relativePath.includes('/tests/') || file.name.includes('.spec.') || file.name.includes('.test.')) {
          analysis.tests.files++;
          analysis.tests.types.push(file.extension);
        } else if (file.relativePath.includes('/auth/') || file.relativePath.includes('/security/') || file.name.includes('guard') || file.name.includes('jwt')) {
          analysis.security.files++;
          analysis.security.types.push(file.extension);
        } else if (file.relativePath.includes('/database/') || file.relativePath.includes('/prisma/') || file.name.includes('schema')) {
          analysis.database.files++;
          analysis.database.types.push(file.extension);
        } else if (file.relativePath.includes('/src/modules/') || file.relativePath.includes('/controllers/') || file.relativePath.includes('/services/')) {
          analysis.backend.files++;
          analysis.backend.types.push(file.extension);
        }

      } else if (file.extension === '.js') {
        analysis.javascript.files++;
        analysis.javascript.lines += lines;
        analysis.javascript.functions += (content.match(/function\s+\w+|const\s+\w+\s*=|=>\s*{/g) || []).length;
        analysis.javascript.imports += (content.match(/import\s+.+from|require\(/g) || []).length;
        analysis.javascript.exports += (content.match(/export\s+|module\.exports/g) || []).length;

        // Categorize JS files
        if (file.name.includes('config') || file.name.includes('webpack') || file.name.includes('babel')) {
          analysis.config.files++;
          analysis.config.types.push(file.extension);
        } else if (file.name.includes('docker') || file.name.includes('deploy') || file.name.includes('build')) {
          analysis.deployment.files++;
          analysis.deployment.types.push(file.extension);
        }

      } else if (file.extension === '.json') {
        analysis.json.files++;
        analysis.json.size += file.size;

      } else if (file.extension === '.md') {
        analysis.markdown.files++;
        analysis.markdown.lines += lines;
        analysis.markdown.words += content.split(/\s+/).length;

        // Categorize markdown files
        if (file.name.toLowerCase().includes('readme') || file.name.toLowerCase().includes('doc')) {
          analysis.documentation.files++;
          analysis.documentation.types.push(file.extension);
        }

      } else if (['.jsx', '.tsx', '.vue', '.html', '.css', '.scss', '.sass', '.less'].includes(file.extension)) {
        analysis.frontend.files++;
        analysis.frontend.types.push(file.extension);
      }
    } catch (error) {
      // Ignorar errores de lectura
    }
  });

  return analysis;
}

// Verificación de estructura de proyecto
function verifyProjectStructure() {
  logSection('🏗️ ESTRUCTURA COMPLETA DEL PROYECTO');

  const rootDir = 'c:/Users/auner/Desktop/bot sas/sysinfo';
  const scanResults = ultraDeepScan(rootDir);

  logInfo(`📊 ESTADÍSTICAS GLOBALES DEL PROYECTO:`);
  logInfo(`   📁 Directorios: ${scanResults.stats.totalDirectories}`);
  logInfo(`   📄 Archivos: ${scanResults.stats.totalFiles}`);
  logInfo(`   💾 Tamaño total: ${(scanResults.stats.totalSize / 1024 / 1024).toFixed(2)} MB`);
  logInfo(`   📂 Profundidad máxima: ${scanResults.stats.maxDepth} niveles`);

  // Top 10 extensiones más comunes
  const sortedExtensions = Object.entries(scanResults.stats.extensions)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10);

  log('\n📋 TOP 10 EXTENSIONES MÁS COMUNES:');
  sortedExtensions.forEach(([ext, count]) => {
    log(`   ${ext || 'sin extensión'}: ${count} archivos`);
  });

  // Archivos más grandes
  log('\n📋 ARCHIVOS MÁS GRANDES:');
  scanResults.stats.largestFiles.forEach(file => {
    log(`   ${file.name}: ${(file.size / 1024).toFixed(2)} KB - ${file.path}`);
  });

  // Ruta más profunda
  if (scanResults.stats.deepestPath) {
    log(`\n📂 RUTA MÁS PROFUNDA: ${scanResults.stats.deepestPath.depth} niveles`);
    log(`   ${scanResults.stats.deepestPath.path}`);
  }

  return scanResults;
}

// Verificación de módulos específicos
function verifySpecificModules() {
  logSection('📦 VERIFICACIÓN DE MÓDULOS ESPECÍFICOS');

  const backendDir = 'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend';
  const scanResults = ultraDeepScan(backendDir, 6);

  // Buscar módulos en src/modules
  const modulesDir = path.join(backendDir, 'src/modules');
  const moduleFiles = scanResults.files.filter(file => 
    file.relativePath.startsWith('src/modules/') && 
    (file.extension === '.ts' || file.extension === '.js')
  );

  // Agrupar por módulo
  const modules = {};
  moduleFiles.forEach(file => {
    const pathParts = file.relativePath.split('/');
    const moduleName = pathParts[2]; // src/modules/[moduleName]/...
    
    if (!modules[moduleName]) {
      modules[moduleName] = {
        files: [],
        controllers: 0,
        services: 0,
        dtos: 0,
        modules: 0,
        guards: 0,
        interceptors: 0,
        entities: 0,
        tests: 0
      };
    }

    modules[moduleName].files.push(file);

    // Categorizar archivos
    if (file.name.includes('.controller.')) modules[moduleName].controllers++;
    if (file.name.includes('.service.')) modules[moduleName].services++;
    if (file.name.includes('.dto.') || file.relativePath.includes('/dto/')) modules[moduleName].dtos++;
    if (file.name.includes('.module.')) modules[moduleName].modules++;
    if (file.name.includes('.guard.')) modules[moduleName].guards++;
    if (file.name.includes('.interceptor.')) modules[moduleName].interceptors++;
    if (file.name.includes('.entity.')) modules[moduleName].entities++;
    if (file.name.includes('.spec.') || file.name.includes('.test.')) modules[moduleName].tests++;
  });

  logInfo(`📊 MÓDULOS ENCONTRADOS: ${Object.keys(modules).length}`);

  Object.entries(modules).forEach(([name, module]) => {
    const isComplete = module.controllers > 0 && module.services > 0;
    const status = isComplete ? '✅' : '⚠️';
    
    log(`${status} ${name}:`);
    log(`   📁 ${module.files.length} archivos`);
    if (module.controllers > 0) log(`   📮 Controllers: ${module.controllers}`);
    if (module.services > 0) log(`   🔧 Services: ${module.services}`);
    if (module.dtos > 0) log(`   🛡️ DTOs: ${module.dtos}`);
    if (module.modules > 0) log(`   📦 Modules: ${module.modules}`);
    if (module.guards > 0) log(`   🔒 Guards: ${module.guards}`);
    if (module.interceptors > 0) log(`   🎯 Interceptors: ${module.interceptors}`);
    if (module.entities > 0) log(`   🗃️ Entities: ${module.entities}`);
    if (module.tests > 0) log(`   🧪 Tests: ${module.tests}`);
    
    if (!isComplete) {
      logWarning(`   ⚠️ Módulo incompleto`);
    }
  });

  return modules;
}

// Verificación de configuración y dependencias
function verifyConfigurationAndDependencies() {
  logSection('⚙️ VERIFICACIÓN DE CONFIGURACIÓN Y DEPENDENCIAS');

  const backendDir = 'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend';
  
  // Analizar package.json
  const packageJsonPath = path.join(backendDir, 'package.json');
  if (fs.existsSync(packageJsonPath)) {
    try {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      
      logSuccess('package.json encontrado');
      
      const deps = packageJson.dependencies || {};
      const devDeps = packageJson.devDependencies || {};
      const scripts = packageJson.scripts || {};
      
      logInfo(`📦 Dependencias: ${Object.keys(deps).length}`);
      logInfo(`🛠️ DevDependencies: ${Object.keys(devDeps).length}`);
      logInfo(`📜 Scripts: ${Object.keys(scripts).length}`);
      
      // Dependencias críticas
      const criticalDeps = [
        '@nestjs/core',
        '@nestjs/common',
        '@nestjs/platform-express',
        '@prisma/client',
        'class-validator',
        'class-transformer',
        'bcrypt',
        'jsonwebtoken',
        'stripe',
        'winston',
        'nodemailer',
        'twilio',
        '@nestjs/config',
        '@nestjs/jwt',
        '@nestjs/passport',
        '@nestjs/swagger'
      ];
      
      log('\n📋 DEPENDENCIAS CRÍTICAS:');
      criticalDeps.forEach(dep => {
        if (deps[dep]) {
          logSuccess(`${dep}: ${deps[dep]}`);
        } else {
          logWarning(`${dep}: NO ENCONTRADA`);
        }
      });
      
      // Scripts importantes
      const importantScripts = ['start', 'build', 'test', 'dev', 'prod', 'migration', 'seed'];
      log('\n📋 SCRIPTS IMPORTANTES:');
      importantScripts.forEach(script => {
        if (scripts[script]) {
          logSuccess(`${script}: ${scripts[script]}`);
        } else {
          logWarning(`${script}: NO ENCONTRADO`);
        }
      });
      
    } catch (error) {
      logError(`Error leyendo package.json: ${error.message}`);
    }
  }
  
  // Verificar archivos de configuración
  const configFiles = [
    '.env', '.env.production', '.env.example', '.env.local',
    'tsconfig.json', 'tsconfig.build.json',
    'nest-cli.json', '.nest-cli.json',
    'docker-compose.yml', 'Dockerfile',
    '.gitignore', '.eslintrc.js', 'prettier.config.js'
  ];
  
  log('\n📋 ARCHIVOS DE CONFIGURACIÓN:');
  configFiles.forEach(file => {
    const filePath = path.join(backendDir, file);
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      logSuccess(`${file}: ${(stats.size / 1024).toFixed(2)} KB`);
    } else {
      logWarning(`${file}: NO ENCONTRADO`);
    }
  });
}

// Verificación de base de datos
function verifyDatabase() {
  logSection('💾 VERIFICACIÓN DE BASE DE DATOS');

  // Buscar directorios de base de datos
  const possibleDbDirs = [
    'c:/Users/auner/Desktop/bot sas/sysinfo/packages/database',
    'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend/database',
    'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend/prisma'
  ];

  let dbDir = null;
  for (const dir of possibleDbDirs) {
    if (fs.existsSync(dir)) {
      dbDir = dir;
      break;
    }
  }

  if (dbDir) {
    logSuccess(`Directorio de base de datos encontrado: ${dbDir}`);
    
    const scanResults = ultraDeepScan(dbDir, 4);
    
    // Buscar schema
    const schemaPath = path.join(dbDir, 'prisma/schema.prisma');
    if (fs.existsSync(schemaPath)) {
      const schemaContent = fs.readFileSync(schemaPath, 'utf8');
      
      const models = schemaContent.match(/model\s+\w+\s*{/g) || [];
      const enums = schemaContent.match(/enum\s+\w+\s*{/g) || [];
      const relations = schemaContent.match(/@\w+\(/g) || [];
      
      logInfo(`📊 MODELOS: ${models.length}`);
      logInfo(`📊 ENUMS: ${enums.length}`);
      logInfo(`📊 RELACIONES: ${relations.length}`);
      
      // Listar modelos
      log('\n📋 MODELOS ENCONTRADOS:');
      models.forEach((model, index) => {
        const modelName = model.replace(/model\s+(\w+)\s*{/, '$1');
        log(`   ${index + 1}. ${modelName}`);
      });
      
      // Listar enums
      log('\n📋 ENUMS ENCONTRADOS:');
      enums.forEach((enum_, index) => {
        const enumName = enum_.replace(/enum\s+(\w+)\s*{/, '$1');
        log(`   ${index + 1}. ${enumName}`);
      });
    }
    
    // Buscar archivos de migración
    const migrationFiles = scanResults.files.filter(file => 
      file.relativePath.includes('migrations/') || 
      file.name.includes('migration')
    );
    
    logInfo(`📊 ARCHIVOS DE MIGRACIÓN: ${migrationFiles.length}`);
    migrationFiles.forEach(file => {
      log(`   📄 ${file.name}`);
    });
    
    // Buscar archivos seed
    const seedFiles = scanResults.files.filter(file => 
      file.name.includes('seed') || 
      file.relativePath.includes('seed/')
    );
    
    logInfo(`📊 ARCHIVOS SEED: ${seedFiles.length}`);
    seedFiles.forEach(file => {
      log(`   📄 ${file.name}`);
    });
    
  } else {
    logError('Directorio de base de datos no encontrado');
  }
}

// Verificación de frontend
function verifyFrontend() {
  logSection('🎨 VERIFICACIÓN DE FRONTEND');

  const rootDir = 'c:/Users/auner/Desktop/bot sas/sysinfo';
  
  // Buscar directorios frontend
  const possibleFrontendDirs = [
    path.join(rootDir, 'frontend'),
    path.join(rootDir, 'client'),
    path.join(rootDir, 'web'),
    path.join(rootDir, 'apps/frontend'),
    path.join(rootDir, 'packages/frontend')
  ];

  let frontendDirs = [];
  possibleFrontendDirs.forEach(dir => {
    if (fs.existsSync(dir)) {
      frontendDirs.push(dir);
    }
  });

  if (frontendDirs.length > 0) {
    logInfo(`📊 DIRECTORIOS FRONTEND ENCONTRADOS: ${frontendDirs.length}`);
    
    frontendDirs.forEach(dir => {
      log(`   📁 ${dir}`);
      
      const scanResults = ultraDeepScan(dir, 4);
      const analysis = analyzeSourceCode(scanResults.files);
      
      log(`      📄 ${scanResults.stats.totalFiles} archivos`);
      log(`      💾 ${(scanResults.stats.totalSize / 1024 / 1024).toFixed(2)} MB`);
      
      if (analysis.frontend.files > 0) {
        log(`      🎨 Frontend files: ${analysis.frontend.files}`);
        analysis.frontend.types.forEach(type => {
          log(`         ${type}`);
        });
      }
    });
  } else {
    logWarning('Directorios frontend no encontrados en rutas estándar');
    
    // Buscar archivos frontend en todo el proyecto
    const fullScan = ultraDeepScan(rootDir, 6);
    const frontendFiles = fullScan.files.filter(file => 
      ['.jsx', '.tsx', '.vue', '.html', '.css', '.scss', '.sass', '.less'].includes(file.extension)
    );
    
    logInfo(`📊 ARCHIVOS FRONTEND DISPERSOS: ${frontendFiles.length}`);
    
    // Agrupar por tipo
    const frontendByType = {};
    frontendFiles.forEach(file => {
      if (!frontendByType[file.extension]) {
        frontendByType[file.extension] = [];
      }
      frontendByType[file.extension].push(file);
    });
    
    Object.entries(frontendByType).forEach(([ext, files]) => {
      log(`   ${ext}: ${files.length} archivos`);
    });
  }
}

// Verificación de tests
function verifyTests() {
  logSection('🧪 VERIFICACIÓN DE TESTS');

  const backendDir = 'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend';
  const scanResults = ultraDeepScan(backendDir, 6);
  
  // Buscar archivos de test
  const testPatterns = [
    /\.spec\./,
    /\.test\./,
    /test\./,
    /spec\./,
    /\/test\//,
    /\/tests\//,
    /\/__tests__\//
  ];
  
  const testFiles = scanResults.files.filter(file => 
    testPatterns.some(pattern => pattern.test(file.relativePath))
  );
  
  logInfo(`📊 ARCHIVOS DE TESTS ENCONTRADOS: ${testFiles.length}`);
  
  // Agrupar por tipo de test
  const testTypes = {
    unit: [],
    integration: [],
    e2e: [],
    component: [],
    service: [],
    controller: []
  };
  
  testFiles.forEach(file => {
    const path = file.relativePath.toLowerCase();
    
    if (path.includes('unit') || path.includes('spec')) {
      testTypes.unit.push(file);
    } else if (path.includes('integration')) {
      testTypes.integration.push(file);
    } else if (path.includes('e2e') || path.includes('end-to-end')) {
      testTypes.e2e.push(file);
    } else if (path.includes('component')) {
      testTypes.component.push(file);
    } else if (path.includes('service')) {
      testTypes.service.push(file);
    } else if (path.includes('controller')) {
      testTypes.controller.push(file);
    }
  });
  
  Object.entries(testTypes).forEach(([type, files]) => {
    if (files.length > 0) {
      log(`   ${type}: ${files.length} archivos`);
      files.slice(0, 3).forEach(file => {
        log(`      📄 ${file.name}`);
      });
      if (files.length > 3) {
        log(`      ... y ${files.length - 3} más`);
      }
    }
  });
  
  // Verificar configuración de testing
  const testConfigFiles = [
    'jest.config.js',
    'jest.config.ts',
    '.jestrc',
    '.jestrc.json',
    'vitest.config.js',
    'vitest.config.ts',
    'cypress.config.js',
    'playwright.config.js'
  ];
  
  log('\n📋 CONFIGURACIÓN DE TESTING:');
  testConfigFiles.forEach(file => {
    const filePath = path.join(backendDir, file);
    if (fs.existsSync(filePath)) {
      logSuccess(`${file}: ENCONTRADO`);
    } else {
      logWarning(`${file}: NO ENCONTRADO`);
    }
  });
}

// Verificación de documentación
function verifyDocumentation() {
  logSection('📚 VERIFICACIÓN DE DOCUMENTACIÓN');

  const rootDir = 'c:/Users/auner/Desktop/bot sas/sysinfo';
  const scanResults = ultraDeepScan(rootDir, 6);
  
  // Buscar archivos de documentación
  const docFiles = scanResults.files.filter(file => 
    file.extension === '.md' || 
    file.name.toLowerCase().includes('readme') ||
    file.name.toLowerCase().includes('doc') ||
    file.relativePath.includes('docs/') ||
    file.relativePath.includes('documentation/')
  );
  
  logInfo(`📊 ARCHIVOS DE DOCUMENTACIÓN: ${docFiles.length}`);
  
  // Categorizar documentación
  const docTypes = {
    readme: [],
    technical: [],
    api: [],
    deployment: [],
    contributing: [],
    security: [],
    changelog: [],
    license: [],
    other: []
  };
  
  docFiles.forEach(file => {
    const name = file.name.toLowerCase();
    const path = file.relativePath.toLowerCase();
    
    if (name.includes('readme')) {
      docTypes.readme.push(file);
    } else if (name.includes('api') || path.includes('api/')) {
      docTypes.api.push(file);
    } else if (name.includes('deploy') || name.includes('production')) {
      docTypes.deployment.push(file);
    } else if (name.includes('contributing')) {
      docTypes.contributing.push(file);
    } else if (name.includes('security')) {
      docTypes.security.push(file);
    } else if (name.includes('changelog') || name.includes('changes')) {
      docTypes.changelog.push(file);
    } else if (name.includes('license')) {
      docTypes.license.push(file);
    } else if (name.includes('technical') || name.includes('architecture')) {
      docTypes.technical.push(file);
    } else {
      docTypes.other.push(file);
    }
  });
  
  Object.entries(docTypes).forEach(([type, files]) => {
    if (files.length > 0) {
      log(`   ${type}: ${files.length} archivos`);
      files.slice(0, 5).forEach(file => {
        log(`      📄 ${file.name}`);
      });
      if (files.length > 5) {
        log(`      ... y ${files.length - 5} más`);
      }
    }
  });
  
  // Verificar documentación específica del proyecto
  const projectDocs = [
    'PRODUCTION-100-COMPLETE.md',
    'COMPREHENSIVE-VERIFICATION-REPORT.md',
    'WORKING-COMPONENTS-REPORT.md',
    'FINAL-VERIFICATION-REPORT.md',
    'COMPLETE-SYSTEM-ANALYSIS-REPORT.md'
  ];
  
  log('\n📋 DOCUMENTACIÓN ESPECÍFICA DEL PROYECTO:');
  projectDocs.forEach(doc => {
    const filePath = path.join(rootDir, 'apps/backend', doc);
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      logSuccess(`${doc}: ${(stats.size / 1024).toFixed(2)} KB`);
    } else {
      logWarning(`${doc}: NO ENCONTRADO`);
    }
  });
}

// INICIO DE VERIFICACIÓN ULTIMA
console.log('\n' + '='.repeat(80));
log('🔍 VERIFICACIÓN ULTIMA Y EXHAUSTIVA DEL SISTEMA', 'bold');
console.log('='.repeat(80));

// Ejecutar todas las verificaciones
const projectStructure = verifyProjectStructure();
const modules = verifySpecificModules();
verifyConfigurationAndDependencies();
verifyDatabase();
verifyFrontend();
verifyTests();
verifyDocumentation();

// Análisis de código fuente completo
const backendDir = 'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend';
const backendScan = ultraDeepScan(backendDir, 6);
const codeAnalysis = analyzeSourceCode(backendScan.files);

// RESUMEN FINAL ULTIMO
console.log('\n' + '='.repeat(80));
log('📊 RESUMEN FINAL ULTIMO - VERIFICACIÓN EXHAUSTIVA', 'bold');
console.log('='.repeat(80));

logInfo(`🏗️ ESTRUCTURA DEL PROYECTO:`);
logInfo(`   📁 Directorios totales: ${projectStructure.stats.totalDirectories}`);
logInfo(`   📄 Archivos totales: ${projectStructure.stats.totalFiles}`);
logInfo(`   💾 Tamaño total: ${(projectStructure.stats.totalSize / 1024 / 1024).toFixed(2)} MB`);
logInfo(`   📂 Profundidad máxima: ${projectStructure.stats.maxDepth} niveles`);

logInfo(`\n📦 MÓDULOS BACKEND:`);
logInfo(`   📦 Total módulos: ${Object.keys(modules).length}`);
const completeModules = Object.values(modules).filter(m => m.controllers > 0 && m.services > 0).length;
logInfo(`   ✅ Módulos completos: ${completeModules}/${Object.keys(modules).length}`);

logInfo(`\n💻 ANÁLISIS DE CÓDIGO:`);
logInfo(`   📦 TypeScript: ${codeAnalysis.typescript.files} archivos, ${codeAnalysis.typescript.lines.toLocaleString()} líneas`);
logInfo(`   🔧 JavaScript: ${codeAnalysis.javascript.files} archivos, ${codeAnalysis.javascript.lines.toLocaleString()} líneas`);
logInfo(`   📚 Markdown: ${codeAnalysis.markdown.files} archivos`);
logInfo(`   🗃️ JSON: ${codeAnalysis.json.files} archivos`);

logInfo(`\n🔧 COMPONENTES ESPECÍFICOS:`);
logInfo(`   🔒 Seguridad: ${codeAnalysis.security.files} archivos`);
logInfo(`   🗄️ Base de datos: ${codeAnalysis.database.files} archivos`);
logInfo(`   🧪 Tests: ${codeAnalysis.tests.files} archivos`);
logInfo(`   🎨 Frontend: ${codeAnalysis.frontend.files} archivos`);
logInfo(`   ⚙️ Configuración: ${codeAnalysis.config.files} archivos`);
logInfo(`   📚 Documentación: ${codeAnalysis.documentation.files} archivos`);

logInfo(`\n📊 CLASES Y FUNCIONES:`);
logInfo(`   📦 Clases TypeScript: ${codeAnalysis.typescript.classes}`);
logInfo(`   🔌 Interfaces TypeScript: ${codeAnalysis.typescript.interfaces}`);
logInfo(`   🏷️ Enums TypeScript: ${codeAnalysis.typescript.enums}`);
logInfo(`   🔧 Funciones TypeScript: ${codeAnalysis.typescript.functions}`);
logInfo(`   🔧 Funciones JavaScript: ${codeAnalysis.javascript.functions}`);

console.log('\n' + '='.repeat(80));
log('🚀 VERIFICACIÓN ULTIMA COMPLETADA - ANÁLISIS EXHAUSTIVO FINALIZADO', 'bold');
console.log('='.repeat(80));
