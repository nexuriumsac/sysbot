const path = require('path');
const { Client } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

async function main() {
  const connectionString = process.env.DATABASE_URL ||
    'postgresql://syst_user:syst_password_2024@localhost:5432/syst_db?schema=public';

  const client = new Client({ connectionString });

  try {
    await client.connect();
    const result = await client.query(
      "SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'bot_configs' ORDER BY ordinal_position;"
    );

    console.table(result.rows);
  } catch (error) {
    console.error('Failed to list columns:', error);
    process.exitCode = 1;
  } finally {
    await client.end().catch(() => {});
  }
}

main();
