const axios = require('axios');

async function testBusinessAPI() {
  try {
    console.log('🧪 Probando API de negocios para Business Owner...');
    
    // Login para obtener token
    const loginResponse = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'bmrxoner@gmail.com',
      password: 'auner123'
    });

    const token = loginResponse.data.access_token;
    console.log('✅ Login exitoso, token obtenido');

    // Probar API de negocios
    const businessResponse = await axios.get('http://localhost:3001/api/v1/businesses', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ API de negocios respondió:');
    console.log('   Status:', businessResponse.status);
    console.log('   Negocios encontrados:', businessResponse.data.length);
    
    businessResponse.data.forEach((business, index) => {
      console.log(`   ${index + 1}. ${business.name} (${business.id})`);
    });

  } catch (error) {
    console.error('❌ Error en API de negocios:');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Message:', error.response.data?.message || error.response.statusText);
      console.log('   Data:', error.response.data);
    } else {
      console.log('   Error:', error.message);
    }
  }
}

testBusinessAPI();
