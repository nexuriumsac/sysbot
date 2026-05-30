const axios = require('axios');

async function testOnboardingStatus() {
  try {
    console.log('🧪 Probando onboarding status para Business Owner...');
    
    // Login para obtener token
    const loginResponse = await axios.post('http://localhost:3001/api/v1/auth/login', {
      email: 'bmrxoner@gmail.com',
      password: 'auner123'
    });

    const token = loginResponse.data.access_token;
    const userId = loginResponse.data.user.id;
    console.log('✅ Login exitoso, token obtenido');
    console.log('🔍 User ID:', userId);

    // Probar API de onboarding status
    const onboardingResponse = await axios.get('http://localhost:3001/api/v1/auth/me/onboarding-status', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Onboarding status respondió:');
    console.log('   Status:', onboardingResponse.status);
    console.log('   needsOnboarding:', onboardingResponse.data.needsOnboarding);
    console.log('   Data completa:', onboardingResponse.data);

  } catch (error) {
    console.error('❌ Error en onboarding status:');
    if (error.response) {
      console.log('   Status:', error.response.status);
      console.log('   Message:', error.response.data?.message || error.response.statusText);
      console.log('   Data:', error.response.data);
    } else {
      console.log('   Error:', error.message);
    }
  }
}

testOnboardingStatus();
