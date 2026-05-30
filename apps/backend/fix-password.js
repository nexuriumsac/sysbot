const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function fixPassword() {
  try {
    console.log('🔧 Corrigiendo contraseña del Super Admin...');
    
    // Obtener usuario
    const user = await prisma.user.findFirst({
      where: { email: 'admin@syst.ai' }
    });

    if (!user) {
      console.log('❌ Usuario no encontrado');
      return;
    }

    console.log('✅ Usuario encontrado:', user.email);

    // Verificar contraseña actual
    const currentPasswordValid = await bcrypt.compare('superuser123', user.password);
    console.log(`   Contraseña actual válida: ${currentPasswordValid ? '✅' : '❌'}`);

    // Generar nueva contraseña
    const hashedPassword = await bcrypt.hash('superuser123', 10);
    console.log('   Nueva contraseña generada');

    // Actualizar contraseña
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    });

    console.log('✅ Contraseña actualizada en la BD');

    // Verificar nueva contraseña
    const newPasswordValid = await bcrypt.compare('superuser123', hashedPassword);
    console.log(`   Nueva contraseña válida: ${newPasswordValid ? '✅' : '❌'}`);

    // Probar login
    console.log('\n🧪 Probando login con nueva contraseña...');
    const axios = require('axios');
    
    try {
      const response = await axios.post('http://localhost:3001/api/v1/auth/login', {
        email: 'admin@syst.ai',
        password: 'superuser123'
      });

      console.log('✅ Login exitoso:');
      console.log('   Status:', response.status);
      console.log('   Token:', response.data.token ? 'Generado' : 'No generado');
      console.log('   User Role:', response.data.user?.role || 'N/A');

    } catch (loginError) {
      console.error('❌ Login aún falla:', loginError.response?.data?.message || loginError.message);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

fixPassword();
