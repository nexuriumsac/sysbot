const { PrismaClient } = require('@syst/database');

const prisma = new PrismaClient();

(async () => {
  const columns = await prisma.$queryRaw`
    SELECT column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'bot_configs'
    ORDER BY ordinal_position;
  `;

  console.table(columns);
  await prisma.$disconnect();
})().catch((err) => {
  console.error('Failed to fetch columns:', err);
  prisma.$disconnect().catch(() => {});
  process.exit(1);
});
