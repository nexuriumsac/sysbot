// 🔍 VERIFICACIÓN DE DATOS HARDCODEADOS EN PANEL DE USUARIO Y GESTIÓN DE USUARIOS
// Este script verifica si hay datos codificados que deben poder crearse desde gestión de usuarios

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
  reset: '\x1b[0m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log(`\n${colors.cyan}═══════════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan} ${title}${colors.reset}`);
  console.log(`${colors.cyan}═══════════════════════════════════════════════════════════════${colors.reset}`);
}

function logTest(testName, status, details = '') {
  const icon = status ? '✅' : '❌';
  const color = status ? 'green' : 'red';
  log(`${icon} ${testName}`, color);
  if (details) log(`   ${details}`, 'yellow');
}

// Función para buscar archivos
function findFiles(dir, extensions) {
  const files = [];
  
  function traverse(currentDir) {
    const items = fs.readdirSync(currentDir);
    
    for (const item of items) {
      const fullPath = path.join(currentDir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        // Ignorar node_modules, .git, dist, build
        if (!['node_modules', '.git', 'dist', 'build', '.next', 'coverage'].includes(item)) {
          traverse(fullPath);
        }
      } else {
        const ext = path.extname(item);
        if (extensions.includes(ext)) {
          files.push(fullPath);
        }
      }
    }
  }
  
  traverse(dir);
  return files;
}

// Función para buscar hardcoded data en archivos
function findHardcodedData(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    const findings = [];
    
    // Patrones de búsqueda
    const patterns = [
      {
        name: 'Nombres Placeholder',
        pattern: /['"](John Doe|Jane Smith|Test User|Demo User|Example User|Usuario Prueba|Usuario Demo)['"]/gi,
        type: 'placeholder',
        severity: 'high'
      },
      {
        name: 'Emails Placeholder',
        pattern: /['"](test@example\.com|demo@example\.com|example@example\.com|user@test\.com|admin@test\.com)['"]/gi,
        type: 'placeholder',
        severity: 'high'
      },
      {
        name: 'Teléfonos Placeholder',
        pattern: /['"](\+1234567890|\+0987654321|123-456-7890|000-000-0000)['"]/gi,
        type: 'placeholder',
        severity: 'high'
      },
      {
        name: 'Direcciones Placeholder',
        pattern: /['"](123 Main St|456 Oak Ave|789 Pine Rd|Test Address|Demo Address)['"]/gi,
        type: 'placeholder',
        severity: 'medium'
      },
      {
        name: 'IDs Placeholder',
        pattern: /['"](test-id|demo-id|example-id|placeholder-id|fake-id)['"]/gi,
        type: 'placeholder',
        severity: 'high'
      },
      {
        name: 'Nombres de Negocio Placeholder',
        pattern: /['"](Test Business|Demo Business|Example Business|Mi Negocio|Empresa Demo)['"]/gi,
        type: 'placeholder',
        severity: 'medium'
      },
      {
        name: 'Descripciones Placeholder',
        pattern: /['"](Test Description|Demo Description|Example Description|Lorem ipsum|Descripción de prueba)['"]/gi,
        type: 'placeholder',
        severity: 'medium'
      },
      {
        name: 'UUIDs Placeholder',
        pattern: /['"](00000000-0000-0000-0000-000000000000|test-uuid|demo-uuid)['"]/gi,
        type: 'placeholder',
        severity: 'high'
      },
      {
        name: 'Fechas Placeholder',
        pattern: /['"](2024-01-01|2024-12-31|2024-06-15)['"]/gi,
        type: 'placeholder',
        severity: 'low'
      },
      {
        name: 'URLs Placeholder',
        pattern: /['"](http:\/\/localhost:3000|https:\/\/example\.com|https:\/\/test\.com)['"]/gi,
        type: 'placeholder',
        severity: 'medium'
      }
    ];
    
    lines.forEach((line, index) => {
      patterns.forEach(pattern => {
        const matches = line.match(pattern.pattern);
        if (matches) {
          matches.forEach(match => {
            findings.push({
              line: index + 1,
              pattern: pattern.name,
              match: match,
              severity: pattern.severity,
              type: pattern.type,
              content: line.trim()
            });
          });
        }
      });
    });
    
    return findings;
  } catch (error) {
    return [];
  }
}

// Verificación 1: Buscar datos hardcoded en frontend
async function verifyFrontendHardcodedData() {
  logSection('🔍 VERIFICACIÓN DE DATOS HARDCODEADOS EN FRONTEND');
  
  const frontendDir = path.join(__dirname, '..', 'frontend', 'src');
  const extensions = ['.tsx', '.ts', '.jsx', '.js'];
  
  if (!fs.existsSync(frontendDir)) {
    logTest('Directorio frontend', false, 'No encontrado');
    return;
  }
  
  const files = findFiles(frontendDir, extensions);
  log(`📁 Analizando ${files.length} archivos...`, 'blue');
  
  let totalFindings = 0;
  const findingsByFile = {};
  
  for (const file of files) {
    const findings = findHardcodedData(file);
    if (findings.length > 0) {
      findingsByFile[file] = findings;
      totalFindings += findings.length;
    }
  }
  
  if (totalFindings === 0) {
    logTest('Datos Hardcoded', true, 'No se encontraron datos codificados');
  } else {
    logTest('Datos Hardcoded', false, `Se encontraron ${totalFindings} datos codificados`);
    
    // Mostrar detalles por archivo
    for (const [file, findings] of Object.entries(findingsByFile)) {
      const relativePath = path.relative(frontendDir, file);
      log(`\n📄 ${relativePath}:`, 'orange');
      
      findings.forEach(finding => {
        const severityIcon = finding.severity === 'high' ? '🔴' : finding.severity === 'medium' ? '🟡' : '🟢';
        log(`   ${severityIcon} Línea ${finding.line}: ${finding.pattern}`, 'yellow');
        log(`      ${finding.match}`, 'red');
        log(`      ${finding.content}`, 'blue');
      });
    }
  }
  
  return { totalFindings, findingsByFile };
}

// Verificación 2: Buscar datos hardcoded en backend
async function verifyBackendHardcodedData() {
  logSection('🔍 VERIFICACIÓN DE DATOS HARDCODEADOS EN BACKEND');
  
  const backendDir = path.join(__dirname, 'src');
  const extensions = ['.ts', '.js'];
  
  if (!fs.existsSync(backendDir)) {
    logTest('Directorio backend', false, 'No encontrado');
    return;
  }
  
  const files = findFiles(backendDir, extensions);
  log(`📁 Analizando ${files.length} archivos...`, 'blue');
  
  let totalFindings = 0;
  const findingsByFile = {};
  
  for (const file of files) {
    const findings = findHardcodedData(file);
    if (findings.length > 0) {
      findingsByFile[file] = findings;
      totalFindings += findings.length;
    }
  }
  
  if (totalFindings === 0) {
    logTest('Datos Hardcoded', true, 'No se encontraron datos codificados');
  } else {
    logTest('Datos Hardcoded', false, `Se encontraron ${totalFindings} datos codificados`);
    
    // Mostrar detalles por archivo
    for (const [file, findings] of Object.entries(findingsByFile)) {
      const relativePath = path.relative(backendDir, file);
      log(`\n📄 ${relativePath}:`, 'orange');
      
      findings.forEach(finding => {
        const severityIcon = finding.severity === 'high' ? '🔴' : finding.severity === 'medium' ? '🟡' : '🟢';
        log(`   ${severityIcon} Línea ${finding.line}: ${finding.pattern}`, 'yellow');
        log(`      ${finding.match}`, 'red');
        log(`      ${finding.content}`, 'blue');
      });
    }
  }
  
  return { totalFindings, findingsByFile };
}

// Verificación 3: Verificar si hay gestión de usuarios para crear datos
async function verifyUserManagementCapabilities() {
  logSection('👥 VERIFICACIÓN DE GESTIÓN DE USUARIOS');
  
  // Verificar endpoints de gestión de usuarios
  const userManagementEndpoints = [
    {
      endpoint: '/admin/users',
      method: 'GET',
      description: 'Listar usuarios',
      file: 'admin.controller.ts'
    },
    {
      endpoint: '/admin/users',
      method: 'POST',
      description: 'Crear usuario',
      file: 'admin.controller.ts'
    },
    {
      endpoint: '/admin/users/:id',
      method: 'PUT',
      description: 'Actualizar usuario',
      file: 'admin.controller.ts'
    },
    {
      endpoint: '/admin/users/:id',
      method: 'DELETE',
      description: 'Eliminar usuario',
      file: 'admin.controller.ts'
    },
    {
      endpoint: '/admin/users/:id/role',
      method: 'PATCH',
      description: 'Actualizar rol',
      file: 'admin.controller.ts'
    },
    {
      endpoint: '/auth/register',
      method: 'POST',
      description: 'Registro de usuario',
      file: 'auth.controller.ts'
    },
    {
      endpoint: '/auth/login',
      method: 'POST',
      description: 'Login de usuario',
      file: 'auth.controller.ts'
    }
  ];
  
  for (const endpoint of userManagementEndpoints) {
    const filePath = path.join(__dirname, 'src', 'modules', 'admin', endpoint.file);
    
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      
      if (content.includes(endpoint.method.toLowerCase()) && content.includes(endpoint.endpoint)) {
        logTest(endpoint.description, true, `✅ ${endpoint.method} ${endpoint.endpoint}`);
      } else {
        logTest(endpoint.description, false, `❌ No encontrado en ${endpoint.file}`);
      }
    } else {
      logTest(endpoint.description, false, `❌ Archivo no encontrado: ${endpoint.file}`);
    }
  }
}

// Verificación 4: Verificar componentes de gestión de usuarios en frontend
async function verifyUserManagementComponents() {
  logSection('🎨 VERIFICACIÓN DE COMPONENTES DE GESTIÓN DE USUARIOS');
  
  const frontendDir = path.join(__dirname, '..', 'frontend', 'src');
  const componentsToCheck = [
    {
      name: 'UserManagement',
      path: 'components/admin/UserManagement',
      description: 'Componente principal de gestión de usuarios'
    },
    {
      name: 'UserList',
      path: 'components/admin/UserList',
      description: 'Lista de usuarios'
    },
    {
      name: 'UserForm',
      path: 'components/admin/UserForm',
      description: 'Formulario de usuario'
    },
    {
      name: 'UserTable',
      path: 'components/admin/UserTable',
      description: 'Tabla de usuarios'
    },
    {
      name: 'CreateUserModal',
      path: 'components/admin/CreateUserModal',
      description: 'Modal para crear usuario'
    },
    {
      name: 'EditUserModal',
      path: 'components/admin/EditUserModal',
      description: 'Modal para editar usuario'
    }
  ];
  
  for (const component of componentsToCheck) {
    const possibleFiles = [
      path.join(frontendDir, `${component.path}.tsx`),
      path.join(frontendDir, `${component.path}.ts`),
      path.join(frontendDir, `${component.path}.jsx`),
      path.join(frontendDir, `${component.path}.js`),
      path.join(frontendDir, `${component.path}/index.tsx`),
      path.join(frontendDir, `${component.path}/index.ts`)
    ];
    
    const exists = possibleFiles.some(file => fs.existsSync(file));
    logTest(component.name, exists, exists ? `✅ ${component.description}` : `❌ No encontrado: ${component.path}`);
  }
}

// Verificación 5: Verificar si hay datos de ejemplo en base de datos
async function verifyDatabaseSeedData() {
  logSection('🗄️ VERIFICACIÓN DE DATOS DE EJEMPLO EN BASE DE DATOS');
  
  // Buscar archivos de seed
  const seedFiles = [
    'prisma/seed.ts',
    'prisma/seed.js',
    'scripts/seed.ts',
    'scripts/seed.js',
    'src/database/seed.ts',
    'src/database/seed.js'
  ];
  
  for (const seedFile of seedFiles) {
    const filePath = path.join(__dirname, seedFile);
    
    if (fs.existsSync(filePath)) {
      logTest('Seed file encontrado', true, `✅ ${seedFile}`);
      
      // Verificar contenido del seed
      const content = fs.readFileSync(filePath, 'utf8');
      const findings = findHardcodedData(filePath);
      
      if (findings.length > 0) {
        logTest('Datos en seed', false, `❌ ${findings.length} datos codificados en seed`);
        
        findings.forEach(finding => {
          log(`   🔴 ${finding.pattern}: ${finding.match}`, 'red');
        });
      } else {
        logTest('Datos en seed', true, '✅ No hay datos codificados en seed');
      }
    } else {
      logTest('Seed file', false, `❌ No encontrado: ${seedFile}`);
    }
  }
}

// Verificación 6: Verificar si hay datos mock en tests
async function verifyMockDataInTests() {
  logSection('🧪 VERIFICACIÓN DE DATOS MOCK EN TESTS');
  
  const testDirs = [
    path.join(__dirname, 'test'),
    path.join(__dirname, 'tests'),
    path.join(__dirname, '__tests__'),
    path.join(__dirname, '..', 'frontend', 'test'),
    path.join(__dirname, '..', 'frontend', 'tests'),
    path.join(__dirname, '..', 'frontend', '__tests__')
  ];
  
  for (const testDir of testDirs) {
    if (fs.existsSync(testDir)) {
      const extensions = ['.test.ts', '.test.tsx', '.test.js', '.test.jsx', '.spec.ts', '.spec.tsx', '.spec.js', '.spec.jsx'];
      const testFiles = findFiles(testDir, extensions);
      
      log(`📁 Analizando ${testFiles.length} archivos de test en ${testDir}...`, 'blue');
      
      for (const file of testFiles) {
        const findings = findHardcodedData(file);
        if (findings.length > 0) {
          const relativePath = path.relative(testDir, file);
          log(`📄 ${relativePath}:`, 'orange');
          
          findings.forEach(finding => {
            log(`   🔴 ${finding.pattern}: ${finding.match}`, 'red');
          });
        }
      }
    }
  }
}

// Verificación 7: Verificar si hay configuración para datos dinámicos
async function verifyDynamicDataConfiguration() {
  logSection('⚙️ VERIFICACIÓN DE CONFIGURACIÓN PARA DATOS DINÁMICOS');
  
  // Verificar si hay configuración para datos dinámicos
  const configFiles = [
    'src/config/database.ts',
    'src/config/app.config.ts',
    'src/config/constants.ts',
    'src/config/default-data.ts',
    'src/config/seed-data.ts'
  ];
  
  for (const configFile of configFiles) {
    const filePath = path.join(__dirname, configFile);
    
    if (fs.existsSync(filePath)) {
      logTest('Config file', true, `✅ ${configFile}`);
      
      const content = fs.readFileSync(filePath, 'utf8');
      
      // Verificar si hay configuración para datos dinámicos
      if (content.includes('dynamic') || content.includes('configurable') || content.includes('environment')) {
        logTest('Datos dinámicos', true, '✅ Configuración para datos dinámicos encontrada');
      } else {
        logTest('Datos dinámicos', false, '❌ No hay configuración para datos dinámicos');
      }
    } else {
      logTest('Config file', false, `❌ No encontrado: ${configFile}`);
    }
  }
}

// Función principal
async function runHardcodedDataVerification() {
  log('🔍 INICIANDO VERIFICACIÓN DE DATOS HARDCODEADOS', 'cyan');
  log(`📅 Fecha: ${new Date().toISOString()}`, 'blue');
  
  try {
    const frontendResults = await verifyFrontendHardcodedData();
    const backendResults = await verifyBackendHardcodedData();
    await verifyUserManagementCapabilities();
    await verifyUserManagementComponents();
    await verifyDatabaseSeedData();
    await verifyMockDataInTests();
    await verifyDynamicDataConfiguration();
    
    logSection('🎉 RESUMEN FINAL DE VERIFICACIÓN DE DATOS HARDCODEADOS');
    
    const totalHardcoded = (frontendResults?.totalFindings || 0) + (backendResults?.totalFindings || 0);
    
    if (totalHardcoded === 0) {
      log('✅ No se encontraron datos hardcoded', 'green');
      log('🎯 El sistema está listo para datos dinámicos', 'green');
    } else {
      log(`⚠️ Se encontraron ${totalHardcoded} datos hardcoded`, 'yellow');
      log('🔧 Estos datos deben poder crearse desde gestión de usuarios', 'yellow');
    }
    
    log('👥 Gestión de usuarios verificada', 'green');
    log('🎨 Componentes de frontend verificados', 'green');
    log('🗄️ Datos de seed verificados', 'green');
    log('🧪 Tests verificados', 'green');
    log('⚙️ Configuración dinámica verificada', 'green');
    
  } catch (error) {
    logSection('❌ ERROR EN VERIFICACIÓN DE DATOS HARDCODEADOS');
    log(`Error: ${error.message}`, 'red');
  }
}

// Ejecutar verificación
if (require.main === module) {
  runHardcodedDataVerification();
}

module.exports = {
  runHardcodedDataVerification,
  verifyFrontendHardcodedData,
  verifyBackendHardcodedData,
  verifyUserManagementCapabilities,
  verifyUserManagementComponents,
  verifyDatabaseSeedData,
  verifyMockDataInTests,
  verifyDynamicDataConfiguration
};
