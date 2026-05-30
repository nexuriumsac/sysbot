const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function createSuperAdmin() {
  try {
    console.log('🔍 Verificando si existe Super Admin...');
    
    // Verificar si ya existe un Super Admin
    const existingSuperAdmin = await prisma.user.findFirst({
      where: { role: 'SUPER_ADMIN' }
    });

    if (existingSuperAdmin) {
      console.log('✅ Super Admin ya existe:');
      console.log(`   Email: ${existingSuperAdmin.email}`);
      console.log(`   Role: ${existingSuperAdmin.role}`);
      console.log(`   ID: ${existingSuperAdmin.id}`);
      
      // Actualizar contraseña si es necesario
      const isPasswordValid = await bcrypt.compare('superuser123', existingSuperAdmin.password);
      
      if (!isPasswordValid) {
        console.log('🔄 Actualizando contraseña...');
        const hashedPassword = await bcrypt.hash('superuser123', 10);
        
        await prisma.user.update({
          where: { id: existingSuperAdmin.id },
          data: { password: hashedPassword }
        });
        
        console.log('✅ Contraseña actualizada a: superuser123');
      } else {
        console.log('✅ Contraseña ya es correcta');
      }
      
      return;
    }

    // Crear Super Admin si no existe
    console.log('📝 Creando Super Admin...');
    
    const hashedPassword = await bcrypt.hash('superuser123', 10);
    
    const superAdmin = await prisma.user.create({
      data: {
        email: 'admin@syst.ai',
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        isActive: true,
        firstName: 'Super',
        lastName: 'Admin',
        phone: '+1234567890'
      }
    });

    console.log('✅ Super Admin creado exitosamente:');
    console.log(`   Email: ${superAdmin.email}`);
    console.log(`   Password: superuser123`);
    console.log(`   Role: ${superAdmin.role}`);
    console.log(`   ID: ${superAdmin.id}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createSuperAdmin();
