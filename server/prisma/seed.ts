import { PrismaClient, ClientStatus, ProjectStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const firstNames = ['Maria', 'Giorgos', 'Eleni', 'Nikos', 'Katerina', 'Dimitris', 'Sofia', 'Kostas', 'Anna', 'Yannis'];
const lastNames = ['Papadopoulou', 'Ioannou', 'Georgiou', 'Konstantinou', 'Nikolaou', 'Christou', 'Vasileiou', 'Antoniou', 'Pappa', 'Alexiou'];
const companies = [
  'Aegean Foods', 'Blue Harbor Travel', 'Olive Tech', 'Meltemi Studio', 'Parthenon Logistics', 'Kyma Media',
  'Helios Energy', 'Atlas Consulting', 'Naxos Design', 'Thalassa Hotels', 'Orion Software', 'Delta Retail',
];
const projectTitles = [
  'Website redesign', 'Mobile app MVP', 'SEO audit', 'E-shop integration', 'Brand identity',
  'CRM migration', 'Marketing landing page', 'Analytics setup', 'Booking system', 'Newsletter automation',
];
const clientStatuses: ClientStatus[] = ['ACTIVE', 'ACTIVE', 'LEAD', 'ACTIVE', 'INACTIVE'];
const projectStatuses: ProjectStatus[] = ['IN_PROGRESS', 'COMPLETED', 'PLANNED', 'COMPLETED', 'CANCELLED'];

const DAY = 24 * 60 * 60 * 1000;

function buildClients(count: number, offset: number) {
  return Array.from({ length: count }, (_, idx) => {
    const i = idx + offset;
    const first = firstNames[i % firstNames.length];
    const last = lastNames[(i * 3) % lastNames.length];
    const company = companies[i % companies.length];
    // Spread creation dates over the last ~12 months so charts have data
    const createdAt = new Date(Date.now() - ((i * 9) % 360) * DAY);

    return {
      name: `${first} ${last}`,
      email: `${first}.${last}${i}@example.com`.toLowerCase(),
      phone: `+30 69${String(10000000 + i * 7919).slice(0, 8)}`,
      company,
      status: clientStatuses[i % clientStatuses.length],
      notes: i % 3 === 0 ? 'Prefers communication by email.' : null,
      createdAt,
      projects: {
        create: Array.from({ length: i % 4 }, (_, p) => ({
          title: projectTitles[(i + p) % projectTitles.length],
          status: projectStatuses[(i + p) % projectStatuses.length],
          budget: 500 + ((i * 137 + p * 53) % 50) * 100,
          deadline: new Date(createdAt.getTime() + (30 + p * 20) * DAY),
          createdAt: new Date(createdAt.getTime() + p * 5 * DAY),
        })),
      },
    };
  });
}

async function main() {
  console.log('Seeding database...');

  await prisma.project.deleteMany();
  await prisma.client.deleteMany();
  await prisma.user.deleteMany();

  const [adminHash, demoHash] = await Promise.all([
    bcrypt.hash('admin1234', 10),
    bcrypt.hash('demo1234', 10),
  ]);

  const admin = await prisma.user.create({
    data: { name: 'Admin User', email: 'admin@example.com', passwordHash: adminHash, role: 'ADMIN' },
  });
  const demo = await prisma.user.create({
    data: { name: 'Demo User', email: 'demo@example.com', passwordHash: demoHash, role: 'USER' },
  });

  for (const data of buildClients(40, 0)) {
    await prisma.client.create({ data: { ...data, ownerId: demo.id } });
  }
  for (const data of buildClients(8, 40)) {
    await prisma.client.create({ data: { ...data, ownerId: admin.id } });
  }

  console.log('Done. Accounts: demo@example.com / demo1234, admin@example.com / admin1234');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
