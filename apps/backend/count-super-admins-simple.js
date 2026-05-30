const { Client } = require('pg');

async function countSuperAdmins() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    user: 'syst_user',
    password: 'syst_password_2024',
    database: 'syst_db'
  });

  try {
    await client.connect();
    console.log('Conectado a la base de datos');

    const result = await client.query('SELECT role, COUNT(*) as count FROM "User" GROUP BY role');
    console.log('Distribución de roles:');
    result.rows.forEach(row => {
      console.log(`- ${row.role}: ${row.count}`);
    });

    const superAdminResult = await client.query('SELECT COUNT(*) as count FROM "User" WHERE role = $1', ['SUPER_ADMIN']);
    const superAdminCount = parseInt(superAdminResult.rows[0].count);

    console.log(`\nNúmero total de Super Admin users: ${superAdminCount}`);

    const allUsersResult = await client.query('SELECT id, email, role FROM "User"');
    console.log('\nLista completa de usuarios:');
    allUsersResult.rows.forEach(user => {
      console.log(`- ${user.email} (${user.role}) - ID: ${user.id}`);
    });

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

countSuperAdmins();


