process.env.DATABASE_URL = "postgresql://syst_app@localhost:5432/syst_db?schema=public";
const { PrismaClient } = require('@syst/database');
const { Client } = require('pg');

async function testConnection() {
  console.log('🔍 Testing database connection...');
  console.log('DATABASE_URL:', process.env.DATABASE_URL);
  
  // Test with pg client first
  console.log('\n--- Testing with pg client ---');
  const pgClient = new Client({
    host: 'localhost',
    port: 5432,
    user: 'syst_app',
    database: 'syst_db'
  });
  
  try {
    await pgClient.connect();
    console.log('✅ pg client connected successfully!');
    const result = await pgClient.query('SELECT 1 as test');
    console.log('Query result:', result.rows);
    await pgClient.end();
  } catch (error) {
    console.error('❌ pg client failed:', error.message);
  }
  
  // Test with Prisma
  console.log('\n--- Testing with Prisma ---');
  const prisma = new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
  });
  
  try {
    await prisma.$connect();
    console.log('✅ Prisma connected successfully!');
    
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    console.log('Query result:', result);
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('❌ Prisma failed:', error.message);
    console.error('Full error:', error);
  }
}

testConnection();
