// 🔍 VERIFICACIÓN PROFUNDA DEL SISTEMA COMPLETO
// Verificación exhaustiva de TODOS los componentes existentes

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

// Escanear directorio recursivamente
function scanDirectory(dirPath, maxDepth = 5, currentDepth = 0) {
  if (currentDepth >= maxDepth) return [];
  
  const results = [];
  
  try {
    const items = fs.readdirSync(dirPath);
    
    for (const item of items) {
      const fullPath = path.join(dirPath, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        results.push({
          type: 'directory',
          name: item,
          path: fullPath,
          depth: currentDepth
        });
        
        // Escanear subdirectorios
        const subResults = scanDirectory(fullPath, maxDepth, currentDepth + 1);
        results.push(...subResults);
      } else {
        results.push({
          type: 'file',
          name: item,
          path: fullPath,
          depth: currentDepth,
          size: stat.size,
          extension: path.extname(item)
        });
      }
    }
  } catch (error) {
    // Ignorar errores de permisos
  }
  
  return results;
}

// Analizar archivo TypeScript
function analyzeTypeScriptFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    
    const analysis = {
      imports: content.match(/import\s+.+from\s+['"][^'"]+['"];?/g) || [],
      exports: content.match(/export\s+(class|interface|enum|function|const|type)/g) || [],
      classes: content.match(/class\s+\w+/g) || [],
      interfaces: content.match(/interface\s+\w+/g) || [],
      enums: content.match(/enum\s+\w+/g) || [],
      decorators: content.match(/@\w+/g) || [],
      methods: content.match(/(?:async\s+)?(?:public|private|protected)?\s+\w+\s*\(/g) || [],
      lines: content.split('\n').length,
      size: fs.statSync(filePath).size
    };
    
    return analysis;
  } catch (error) {
    return null;
  }
}

// Verificar estructura de proyecto
function verifyProjectStructure() {
  logSection('📁 ESTRUCTURA COMPLETA DEL PROYECTO');
  
  const backendDir = 'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend';
  const allItems = scanDirectory(backendDir, 6);
  
  // Agrupar por tipo
  const files = allItems.filter(item => item.type === 'file');
  const directories = allItems.filter(item => item.type === 'directory');
  
  logInfo(`📊 Total de archivos encontrados: ${files.length}`);
  logInfo(`📁 Total de directorios encontrados: ${directories.length}`);
  
  // Agrupar archivos por extensión
  const filesByExtension = {};
  files.forEach(file => {
    const ext = file.extension || 'no-extension';
    filesByExtension[ext] = (filesByExtension[ext] || 0) + 1;
  });
  
  logInfo('📋 Archivos por extensión:');
  Object.entries(filesByExtension).forEach(([ext, count]) => {
    log(`   ${ext || 'sin extensión'}: ${count} archivos`);
  });
  
  // Buscar archivos específicos importantes
  const importantFiles = [
    'package.json',
    'tsconfig.json',
    'nest-cli.json',
    '.env',
    '.env.production',
    '.env.example',
    'README.md',
    'Dockerfile',
    'docker-compose.yml'
  ];
  
  log('\n📋 Archivos de configuración importantes:');
  importantFiles.forEach(filename => {
    const found = files.find(file => file.name === filename);
    if (found) {
      logSuccess(`${filename} - ENCONTRADO (${(found.size / 1024).toFixed(2)} KB)`);
    } else {
      logWarning(`${filename} - NO ENCONTRADO`);
    }
  });
  
  return { files, directories, filesByExtension };
}

// Analizar todos los archivos TypeScript
function analyzeAllTypeScriptFiles() {
  logSection('🔍 ANÁLISIS PROFUNDO DE ARCHIVOS TYPESCRIPT');
  
  const backendDir = 'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend';
  const allItems = scanDirectory(backendDir, 6);
  const tsFiles = allItems.filter(item => item.type === 'file' && item.extension === '.ts');
  
  logInfo(`📊 Analizando ${tsFiles.length} archivos TypeScript...`);
  
  let totalClasses = 0;
  let totalInterfaces = 0;
  let totalEnums = 0;
  let totalMethods = 0;
  let totalDecorators = 0;
  let totalLines = 0;
  
  const fileAnalysis = [];
  
  tsFiles.forEach(file => {
    const analysis = analyzeTypeScriptFile(file.path);
    if (analysis) {
      totalClasses += analysis.classes.length;
      totalInterfaces += analysis.interfaces.length;
      totalEnums += analysis.enums.length;
      totalMethods += analysis.methods.length;
      totalDecorators += analysis.decorators.length;
      totalLines += analysis.lines;
      
      fileAnalysis.push({
        path: file.path.replace('c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend/', ''),
        ...analysis
      });
    }
  });
  
  logInfo(`📊 ESTADÍSTICAS GLOBALES TYPESCRIPT:`);
  logInfo(`   📦 Clases: ${totalClasses}`);
  logInfo(`   🔌 Interfaces: ${totalInterfaces}`);
  logInfo(`   🏷️ Enums: ${totalEnums}`);
  logInfo(`   🔧 Métodos: ${totalMethods}`);
  logInfo(`   🎨 Decoradores: ${totalDecorators}`);
  logInfo(`   📄 Líneas totales: ${totalLines}`);
  
  // Mostrar archivos más complejos
  const complexFiles = fileAnalysis
    .filter(f => f.lines > 100)
    .sort((a, b) => b.lines - a.lines)
    .slice(0, 10);
  
  log('\n📋 Archivos más complejos (>100 líneas):');
  complexFiles.forEach(file => {
    log(`   ${file.path}: ${file.lines} líneas, ${file.classes.length} clases, ${file.methods.length} métodos`);
  });
  
  return { fileAnalysis, totalClasses, totalInterfaces, totalEnums, totalMethods, totalDecorators, totalLines };
}

// Buscar módulos y servicios adicionales
function findAdditionalModules() {
  logSection('🔍 BÚSQUEDA DE MÓDULOS ADICIONALES');
  
  const backendDir = 'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend';
  const srcDir = path.join(backendDir, 'src');
  
  if (!fs.existsSync(srcDir)) {
    logError('Directorio SRC no encontrado');
    return;
  }
  
  const allItems = scanDirectory(srcDir, 5);
  const directories = allItems.filter(item => item.type === 'directory');
  
  // Buscar directorios que puedan ser módulos
  const potentialModules = directories.filter(dir => {
    const dirName = dir.name.toLowerCase();
    return dir.depth === 1 && !dirName.startsWith('.') && dirName !== 'common' && dirName !== 'utils';
  });
  
  logInfo(`📊 Módulos potenciales encontrados: ${potentialModules.length}`);
  
  const modules = [];
  
  potentialModules.forEach(dir => {
    const modulePath = dir.path;
    const moduleFiles = allItems.filter(item => 
      item.type === 'file' && 
      item.path.startsWith(modulePath)
    );
    
    const hasController = moduleFiles.some(f => f.name.includes('.controller.ts'));
    const hasService = moduleFiles.some(f => f.name.includes('.service.ts'));
    const hasModule = moduleFiles.some(f => f.name.includes('.module.ts'));
    const hasDTO = moduleFiles.some(f => f.path.includes('dto/') || f.name.includes('.dto.ts'));
    
    modules.push({
      name: dir.name,
      path: modulePath,
      files: moduleFiles.length,
      hasController,
      hasService,
      hasModule,
      hasDTO,
      isComplete: hasController && hasService
    });
  });
  
  // Mostrar resultados
  modules.forEach(module => {
    const status = module.isComplete ? '✅' : '⚠️';
    log(`${status} ${module.name}: ${module.files} archivos`);
    
    if (module.hasController) log(`   📮 Controller: SÍ`);
    if (module.hasService) log(`   🔧 Service: SÍ`);
    if (module.hasModule) log(`   📦 Module: SÍ`);
    if (module.hasDTO) log(`   🛡️ DTOs: SÍ`);
    
    if (!module.isComplete) {
      logWarning(`   ⚠️ Módulo incompleto`);
    }
  });
  
  return modules;
}

// Analizar configuración y dependencias
function analyzeConfiguration() {
  logSection('⚙️ ANÁLISIS DE CONFIGURACIÓN Y DEPENDENCIAS');
  
  const backendDir = 'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend';
  const packageJsonPath = path.join(backendDir, 'package.json');
  
  if (fs.existsSync(packageJsonPath)) {
    try {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      
      logSuccess('package.json encontrado y analizado');
      
      // Analizar dependencias
      const dependencies = packageJson.dependencies || {};
      const devDependencies = packageJson.devDependencies || {};
      
      logInfo(`📦 Dependencias: ${Object.keys(dependencies).length}`);
      logInfo(`🛠️ DevDependencies: ${Object.keys(devDependencies).length}`);
      
      // Dependencias importantes
      const importantDeps = [
        '@nestjs/common',
        '@nestjs/core',
        '@nestjs/platform-express',
        '@prisma/client',
        'class-validator',
        'class-transformer',
        'bcrypt',
        'jsonwebtoken',
        'stripe'
      ];
      
      log('\n📋 Dependencias críticas:');
      importantDeps.forEach(dep => {
        if (dependencies[dep]) {
          logSuccess(`${dep}: ${dependencies[dep]}`);
        } else {
          logWarning(`${dep}: NO ENCONTRADA`);
        }
      });
      
      // Scripts
      const scripts = packageJson.scripts || {};
      log('\n📋 Scripts disponibles:');
      Object.entries(scripts).forEach(([name, command]) => {
        log(`   ${name}: ${command}`);
      });
      
    } catch (error) {
      logError(`Error analizando package.json: ${error.message}`);
    }
  } else {
    logError('package.json no encontrado');
  }
  
  // Verificar archivos de entorno
  const envFiles = ['.env', '.env.production', '.env.example', '.env.local'];
  log('\n📋 Archivos de entorno:');
  envFiles.forEach(file => {
    const filePath = path.join(backendDir, file);
    if (fs.existsSync(filePath)) {
      logSuccess(`${file}: EXISTE`);
    } else {
      logWarning(`${file}: NO EXISTE`);
    }
  });
}

// Verificar archivos de base de datos
function verifyDatabaseFiles() {
  logSection('💾 VERIFICACIÓN DE ARCHIVOS DE BASE DE DATOS');
  
  const databaseDir = 'c:/Users/auner/Desktop/bbot sas/sysinfo/packages/database';
  
  if (fs.existsSync(databaseDir)) {
    logSuccess('Directorio database encontrado');
    
    const dbItems = scanDirectory(databaseDir, 4);
    const dbFiles = dbItems.filter(item => item.type === 'file');
    
    logInfo(`📊 Archivos de base de datos: ${dbFiles.length}`);
    
    // Buscar archivos importantes
    const importantDbFiles = [
      'schema.prisma',
      'seed.ts',
      'migrations'
    ];
    
    dbFiles.forEach(file => {
      const fileName = file.name;
      if (importantDbFiles.some(imp => fileName.includes(imp))) {
        logSuccess(`${fileName}: ENCONTRADO`);
      }
    });
    
    // Verificar schema
    const schemaPath = path.join(databaseDir, 'prisma/schema.prisma');
    if (fs.existsSync(schemaPath)) {
      const schemaContent = fs.readFileSync(schemaPath, 'utf8');
      const models = schemaContent.match(/model\s+\w+/g) || [];
      const enums = schemaContent.match(/enum\s+\w+/g) || [];
      
      logInfo(`📊 Models encontrados: ${models.length}`);
      logInfo(`📊 Enums encontrados: ${enums.length}`);
      
      models.forEach(model => log(`   ${model}`));
      enums.forEach(enum_ => log(`   ${enum_}`));
    }
    
  } else {
    logWarning('Directorio database no encontrado en la ruta esperada');
    
    // Buscar en otras ubicaciones
    const altPaths = [
      'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend/prisma',
      'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend/database'
    ];
    
    altPaths.forEach(altPath => {
      if (fs.existsSync(altPath)) {
        logInfo(`Base de datos encontrada en: ${altPath}`);
      }
    });
  }
}

// Búsqueda de archivos frontend
function findFrontendFiles() {
  logSection('🎨 BÚSQUEDA DE ARCHIVOS FRONTEND');
  
  const rootDir = 'c:/Users/auner/Desktop/bot sas/sysinfo';
  
  if (fs.existsSync(rootDir)) {
    const allItems = scanDirectory(rootDir, 4);
    
    // Buscar directorios frontend
    const frontendDirs = allItems.filter(item => 
      item.type === 'directory' && 
      (item.name.toLowerCase().includes('frontend') || 
       item.name.toLowerCase().includes('client') ||
       item.name.toLowerCase().includes('web'))
    );
    
    logInfo(`📊 Directorios frontend potenciales: ${frontendDirs.length}`);
    
    frontendDirs.forEach(dir => {
      log(`   📁 ${dir.name}: ${dir.path}`);
      
      // Analizar contenido del directorio
      const dirItems = allItems.filter(item => 
        item.type === 'file' && 
        item.path.startsWith(dir.path)
      );
      
      const hasReact = dirItems.some(f => f.name.includes('react') || f.name.includes('jsx') || f.name.includes('tsx'));
      const hasVue = dirItems.some(f => f.name.includes('vue'));
      const hasAngular = dirItems.some(f => f.name.includes('angular') || f.name.includes('component.ts'));
      const hasHTML = dirItems.some(f => f.extension === '.html');
      const hasCSS = dirItems.some(f => f.extension === '.css' || f.extension === '.scss');
      
      log(`      📦 ${dirItems.length} archivos`);
      if (hasReact) log(`      ⚛️ React detectado`);
      if (hasVue) log(`      💚 Vue detectado`);
      if (hasAngular) log(`      🔺 Angular detectado`);
      if (hasHTML) log(`      📄 HTML detectado`);
      if (hasCSS) log(`      🎨 CSS detectado`);
    });
    
    // Buscar archivos frontend específicos
    const frontendFiles = allItems.filter(item => 
      item.type === 'file' && 
      (item.extension === '.jsx' || 
       item.extension === '.tsx' || 
       item.extension === '.vue' ||
       item.name.includes('component') ||
       item.name.includes('page') ||
       item.name.includes('layout'))
    );
    
    logInfo(`📊 Archivos frontend encontrados: ${frontendFiles.length}`);
    
    // Mostrar algunos ejemplos
    const sampleFiles = frontendFiles.slice(0, 10);
    sampleFiles.forEach(file => {
      log(`   📄 ${file.name}`);
    });
    
  } else {
    logError('Directorio raíz no encontrado');
  }
}

// Verificación de tests y documentación
function verifyTestsAndDocs() {
  logSection('🧪 VERIFICACIÓN DE TESTS Y DOCUMENTACIÓN');
  
  const backendDir = 'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend';
  const allItems = scanDirectory(backendDir, 4);
  
  // Buscar archivos de tests
  const testFiles = allItems.filter(item => 
    item.type === 'file' && 
    (item.name.includes('.spec.') || 
     item.name.includes('.test.') ||
     item.name.includes('test') ||
     item.path.includes('test/') ||
     item.path.includes('tests/') ||
     item.path.includes('__tests__/'))
  );
  
  logInfo(`📊 Archivos de tests encontrados: ${testFiles.length}`);
  
  testFiles.forEach(file => {
    log(`   🧪 ${file.name}`);
  });
  
  // Buscar archivos de documentación
  const docFiles = allItems.filter(item => 
    item.type === 'file' && 
    (item.extension === '.md' || 
     item.name.includes('README') ||
     item.name.includes('CHANGELOG') ||
     item.name.includes('LICENSE') ||
     item.path.includes('docs/') ||
     item.path.includes('documentation/'))
  );
  
  logInfo(`📊 Archivos de documentación encontrados: ${docFiles.length}`);
  
  docFiles.forEach(file => {
    log(`   📚 ${file.name}`);
  });
}

// Análisis de seguridad y configuración adicional
function analyzeSecurityAndConfig() {
  logSection('🔒 ANÁLISIS DE SEGURIDAD Y CONFIGURACIÓN ADICIONAL');
  
  const backendDir = 'c:/Users/auner/Desktop/bot sas/sysinfo/apps/backend';
  const allItems = scanDirectory(backendDir, 4);
  
  // Buscar archivos de seguridad
  const securityFiles = allItems.filter(item => 
    item.type === 'file' && 
    (item.name.includes('auth') ||
     item.name.includes('guard') ||
     item.name.includes('jwt') ||
     item.name.includes('security') ||
     item.name.includes('middleware') ||
     item.name.includes('interceptor'))
  );
  
  logInfo(`📊 Archivos de seguridad encontrados: ${securityFiles.length}`);
  
  securityFiles.forEach(file => {
    log(`   🔒 ${file.name}`);
  });
  
  // Buscar archivos de configuración adicional
  const configFiles = allItems.filter(item => 
    item.type === 'file' && 
    (item.name.includes('config') ||
     item.name.includes('setting') ||
     item.name.includes('env') ||
     item.name.includes('constant') ||
     item.name.includes('decorator'))
  );
  
  logInfo(`📊 Archivos de configuración encontrados: ${configFiles.length}`);
  
  configFiles.forEach(file => {
    log(`   ⚙️ ${file.name}`);
  });
}

// INICIO DE VERIFICACIÓN PROFUNDA
console.log('\n' + '='.repeat(80));
log('🔍 VERIFICACIÓN PROFUNDA COMPLETA DEL SISTEMA', 'bold');
console.log('='.repeat(80));

// Ejecutar todas las verificaciones
const structure = verifyProjectStructure();
const tsAnalysis = analyzeAllTypeScriptFiles();
const modules = findAdditionalModules();
analyzeConfiguration();
verifyDatabaseFiles();
findFrontendFiles();
verifyTestsAndDocs();
analyzeSecurityAndConfig();

// RESUMEN FINAL
console.log('\n' + '='.repeat(80));
log('📊 RESUMEN FINAL DE VERIFICACIÓN PROFUNDA', 'bold');
console.log('='.repeat(80));

logInfo(`📁 Directorios totales: ${structure.directories.length}`);
logInfo(`📄 Archivos totales: ${structure.files.length}`);
logInfo(`📦 Clases TypeScript: ${tsAnalysis.totalClasses}`);
logInfo(`🔌 Interfaces TypeScript: ${tsAnalysis.totalInterfaces}`);
logInfo(`🏷️ Enums TypeScript: ${tsAnalysis.totalEnums}`);
logInfo(`🔧 Métodos TypeScript: ${tsAnalysis.totalMethods}`);
logInfo(`🎨 Decoradores TypeScript: ${tsAnalysis.totalDecorators}`);
logInfo(`📄 Líneas de código: ${tsAnalysis.totalLines}`);

const completeModules = modules.filter(m => m.isComplete).length;
logInfo(`📦 Módulos completos: ${completeModules}/${modules.length}`);

console.log('\n' + '='.repeat(80));
log('🚀 VERIFICACIÓN PROFUNDA COMPLETADA', 'bold');
console.log('='.repeat(80));
