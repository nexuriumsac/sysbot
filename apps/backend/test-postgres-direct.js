const { Client } = require('pg');

async function testDirectConnection() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'syst_user',
    password: 'syst_password_2024',
    database: 'syst_db',
    // Forcer el método de autenticación
    connectionTimeoutMillis: 5000,
  });

  try {
    await client.connect();
    console.log('✅ Direct PostgreSQL connection successful!');
    
    const result = await client.query('SELECT current_database(), current_user');
    console.log('Database:', result.rows[0]);
    
    await client.end();
  } catch (error) {
    console.error('❌ Direct connection failed:', error.message);
    console.error('Full error:', error);
  }
}

testDirectConnection();
