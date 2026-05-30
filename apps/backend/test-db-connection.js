const { Client } = require('pg');

async function testConnection(host, port, user, password, database) {
  const client = new Client({
    host,
    port,
    user,
    password,
    database
  });

  try {
    await client.connect();
    console.log(`✅ Conexión exitosa: ${user}@${host}:${port}/${database}`);
    const result = await client.query('SELECT version()');
    console.log('Versión de PostgreSQL:', result.rows[0].version.split(' ')[0] + ' ' + result.rows[0].version.split(' ')[1]);
    await client.end();
    return true;
  } catch (error) {
    console.log(`❌ Error de conexión (${user}@${host}:${port}/${database}): ${error.message}`);
    return false;
  }
}

async function main() {
  const host = 'localhost';
  const port = 5432;

  // Probar diferentes combinaciones
  const credentials = [
    { user: 'postgres', password: '', database: 'postgres' },
    { user: 'postgres', password: 'postgres', database: 'postgres' },
    { user: 'syst_user', password: 'syst_password', database: 'syst_db' },
    { user: 'syst_user', password: 'syst_password_2024', database: 'syst_db' },
    { user: 'postgres', password: 'syst_password', database: 'syst_db' },
    { user: 'postgres', password: 'syst_password_2024', database: 'syst_db' }
  ];

  console.log('🔍 Probando conexiones a PostgreSQL...\n');

  for (const cred of credentials) {
    await testConnection(host, port, cred.user, cred.password, cred.database);
  }

  console.log('\n🏁 Pruebas completadas');
}

main().catch(console.error);

