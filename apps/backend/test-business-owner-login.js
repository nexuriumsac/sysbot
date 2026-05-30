const axios = require('axios');

async function testBusinessOwnerLogin() {
  try {
    console.log('🧪 Probando login de Business Owner...');
    
    const response = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'bmrxoner@gmail.com',
      password: 'auner123'
    });

    console.log('✅ Login exitoso:');
    console.log('   Status:', response.status);
    console.log('   Token:', response.data.access_token ? 'Generado' : 'No generado');
    console.log('   User:', {
      email: response.data.user.email,
      role: response.data.user.role,
      firstName: response.data.user.firstName,
      lastName: response.data.user.lastName,
      needsOnboarding: response.data.user.needsOnboarding
    });

    console.log('\n🎯 Redirección esperada:');
    if (response.data.user.role === 'SUPER_ADMIN') {
      console.log('   → /admin');
    } else if (response.data.user.needsOnboarding) {
      console.log('   → /onboarding');
    } else {
      console.log('   → /dashboard');
    }

  } catch (error) {
    console.error('❌ Error en login:');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Message:', error.response.data?.message || error.response.statusText);
      console.log('   Data:', error.response.data);
    } else {
      console.log('   Error:', error.message);
    }
  }
}

testBusinessOwnerLogin();
