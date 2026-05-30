process.env.DATABASE_URL = "postgresql://syst_user:syst_password_2024@localhost:5432/syst_db?schema=public";
console.log('DATABASE_URL:', JSON.stringify(process.env.DATABASE_URL));
console.log('Length:', process.env.DATABASE_URL.length);
