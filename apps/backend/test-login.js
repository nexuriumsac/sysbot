const axios = require('axios');

async function testLogin() {
  try {
    console.log('🧪 Probando endpoint de login...');
    
    const response = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'admin@syst.ai',
      password: 'superuser123'
    });

    console.log('✅ Login exitoso:');
    console.log('   Status:', response.status);
    console.log('   Token:', response.data.token ? 'Generado' : 'No generado');
    console.log('   User:', response.data.user ? {
      email: response.data.user.email,
      role: response.data.user.role
    } : 'No encontrado');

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

testLogin();
