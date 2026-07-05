import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "postgresql://neondb_owner:npg_TpjuXG4QFix7@3.220.135.142/neondb?sslmode=require&sslaccept=accept_invalid_certs&options=project%3Dep-green-night-at3zcavg-pooler&connection_limit=10&pool_timeout=30"
    }
  },
  log: ['query', 'info', 'warn', 'error'],
});

async function main() {
  console.log('Testing connection to remote Neon DB...');
  try {
    await prisma.$connect();
    console.log('Successfully connected to remote Neon DB!');
    const userCount = await prisma.user.count();
    console.log('User count:', userCount);
  } catch (err) {
    console.error('Connection failed:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
