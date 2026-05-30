import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  const configs = await prisma.systemConfig.findMany();
  console.log(JSON.stringify(configs, null, 2));
  await prisma.$disconnect();
}

main();
