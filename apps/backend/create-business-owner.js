const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function createBusinessOwner() {
  try {
    console.log('🔍 Verificando si existe Business Owner...');
    
    // Verificar si ya existe
    const existingUser = await prisma.user.findFirst({
      where: { email: 'bmrxoner@gmail.com' }
    });

    if (existingUser) {
      console.log('✅ Usuario ya existe:');
      console.log(`   Email: ${existingUser.email}`);
      console.log(`   Role: ${existingUser.role}`);
      
      // Actualizar contraseña si es necesario
      const isPasswordValid = await bcrypt.compare('auner123', existingUser.password);
      
      if (!isPasswordValid) {
        console.log('🔄 Actualizando contraseña...');
        const hashedPassword = await bcrypt.hash('auner123', 10);
        
        await prisma.user.update({
          where: { id: existingUser.id },
          data: { password: hashedPassword }
        });
        
        console.log('✅ Contraseña actualizada a: auner123');
      } else {
        console.log('✅ Contraseña ya es correcta');
      }
      
      return;
    }

    // Crear Business Owner si no existe
    console.log('📝 Creando Business Owner...');
    
    const hashedPassword = await bcrypt.hash('auner123', 10);
    
    const businessOwner = await prisma.user.create({
      data: {
        email: 'bmrxoner@gmail.com',
        password: hashedPassword,
        role: 'BUSINESS_OWNER',
        isActive: true,
        firstName: 'Business',
        lastName: 'Owner',
        phone: '+1234567890'
      }
    });

    console.log('✅ Business Owner creado exitosamente:');
    console.log(`   Email: ${businessOwner.email}`);
    console.log(`   Password: auner123`);
    console.log(`   Role: ${businessOwner.role}`);
    console.log(`   ID: ${businessOwner.id}`);

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createBusinessOwner();
