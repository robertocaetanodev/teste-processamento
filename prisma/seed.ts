import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function hash(password: string) {
  return bcrypt.hash(password, 10);
}

async function main() {
  const password = await hash("senha1234");

  const admin = await prisma.user.upsert({
    where: { email: "admin@bico.app" },
    update: {},
    create: {
      name: "Administrador Bico",
      email: "admin@bico.app",
      phone: "61999990000",
      passwordHash: password,
      role: "ADMIN",
    },
  });

  const companySeeds = [
    {
      email: "buffet@bico.app",
      companyName: "Buffet Sabor & Arte",
      document: "11222333000181",
      city: "Brasília/DF",
      address: "SHS Quadra 6, Bloco A",
      description: "Buffet especializado em eventos corporativos e sociais.",
    },
    {
      email: "eventos@bico.app",
      companyName: "Prime Eventos",
      document: "22333444000192",
      city: "São Paulo/SP",
      address: "Av. Paulista, 1000",
      description: "Produtora de eventos e ativações de marca.",
    },
  ];

  const companies = [];
  for (const seed of companySeeds) {
    const user = await prisma.user.upsert({
      where: { email: seed.email },
      update: {},
      create: {
        name: seed.companyName,
        email: seed.email,
        phone: "6133330000",
        passwordHash: password,
        role: "COMPANY",
        companyProfile: {
          create: {
            companyName: seed.companyName,
            document: seed.document,
            address: seed.address,
            city: seed.city,
            description: seed.description,
          },
        },
      },
      include: { companyProfile: true },
    });
    companies.push(user);
  }

  const workerSeeds = [
    { name: "João Silva", email: "joao@bico.app", cpf: "52998224725", city: "Brasília/DF", category: "GARCOM" as const, availability: "QUALQUER_HORARIO" as const },
    { name: "Maria Souza", email: "maria.seed@bico.app", cpf: "11144477735", city: "Brasília/DF", category: "EVENTOS" as const, availability: "TARDE" as const },
    { name: "Pedro Santos", email: "pedro@bico.app", cpf: "93541134780", city: "São Paulo/SP", category: "CARGA_DESCARGA" as const, availability: "MANHA" as const },
    { name: "Ana Costa", email: "ana@bico.app", cpf: "39053344705", city: "Brasília/DF", category: "LIMPEZA" as const, availability: "NOITE" as const },
  ];

  const workers = [];
  for (const seed of workerSeeds) {
    const user = await prisma.user.upsert({
      where: { email: seed.email },
      update: {},
      create: {
        name: seed.name,
        email: seed.email,
        phone: "6199990000",
        passwordHash: password,
        role: "WORKER",
        workerProfile: {
          create: {
            cpf: seed.cpf,
            address: "Rua das Flores, 100",
            city: seed.city,
            category: seed.category,
            availability: seed.availability,
            bio: `Profissional experiente na área de ${seed.category.toLowerCase()}.`,
          },
        },
      },
      include: { workerProfile: true },
    });
    workers.push(user);
  }

  const company1 = companies[0].companyProfile!;
  const company2 = companies[1].companyProfile!;

  const jobSeeds = [
    {
      companyId: company1.id,
      title: "Garçom para evento corporativo",
      category: "EVENTOS" as const,
      description: "Precisamos de garçom para servir coquetel e jantar em evento corporativo. Experiência com atendimento a mesa é um diferencial.",
      city: "Brasília/DF",
      address: "SGAS 900",
      date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      startTime: "18:00",
      endTime: "23:00",
      paymentValue: 180,
      positions: 3,
      dressCode: "Camisa preta e calça preta",
      requirements: ["Experiência anterior", "Pontualidade"],
    },
    {
      companyId: company1.id,
      title: "Auxiliar de cozinha para buffet",
      category: "AUXILIAR_COZINHA" as const,
      description: "Auxiliar de cozinha para preparo de pratos e organização durante evento de grande porte.",
      city: "Brasília/DF",
      address: "SHS Quadra 6",
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      startTime: "08:00",
      endTime: "16:00",
      paymentValue: 150,
      positions: 2,
      dressCode: "Uniforme branco",
      requirements: [],
    },
    {
      companyId: company2.id,
      title: "Promotor de vendas para ativação de marca",
      category: "PROMOTOR_VENDAS" as const,
      description: "Ativação de marca em shopping center, abordagem ao público e distribuição de brindes.",
      city: "São Paulo/SP",
      address: "Av. Paulista, 2000",
      date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      startTime: "10:00",
      endTime: "18:00",
      paymentValue: 200,
      positions: 4,
      dressCode: "Camiseta da marca (fornecida)",
      requirements: ["Boa comunicação"],
    },
    {
      companyId: company2.id,
      title: "Carga e descarga para mudança de estande",
      category: "CARGA_DESCARGA" as const,
      description: "Auxílio na montagem e desmontagem de estande em feira de negócios.",
      city: "São Paulo/SP",
      address: "Pavilhão de Exposições",
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      startTime: "07:00",
      endTime: "12:00",
      paymentValue: 130,
      positions: 5,
      dressCode: null,
      requirements: ["Disposição para trabalho físico"],
      minAge: 18,
    },
  ];

  const jobs = [];
  for (const seed of jobSeeds) {
    const existing = await prisma.job.findFirst({
      where: { title: seed.title, companyId: seed.companyId },
    });
    const job =
      existing ??
      (await prisma.job.create({
        data: {
          companyId: seed.companyId,
          title: seed.title,
          category: seed.category,
          description: seed.description,
          city: seed.city,
          address: seed.address,
          date: seed.date,
          startTime: seed.startTime,
          endTime: seed.endTime,
          paymentValue: seed.paymentValue,
          positions: seed.positions,
          dressCode: seed.dressCode,
          requirements: seed.requirements,
          minAge: seed.minAge ?? null,
          status: "PUBLISHED",
        },
      }));
    jobs.push(job);
  }

  // Demo application + approved work + completed + review for the first worker/job
  const worker1 = workers[0].workerProfile!;
  const job1 = jobs[0];

  const existingApplication = await prisma.application.findUnique({
    where: { jobId_workerId: { jobId: job1.id, workerId: worker1.id } },
  });

  if (!existingApplication) {
    const application = await prisma.application.create({
      data: {
        jobId: job1.id,
        workerId: worker1.id,
        status: "APPROVED",
        decidedAt: new Date(),
      },
    });

    const work = await prisma.work.create({
      data: {
        applicationId: application.id,
        jobId: job1.id,
        workerId: worker1.id,
        companyId: job1.companyId,
        status: "COMPLETED",
        paymentValue: job1.paymentValue,
        scheduledDate: job1.date,
        startedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.conversation.create({
      data: {
        jobId: job1.id,
        applicationId: application.id,
        companyId: job1.companyId,
        workerId: worker1.id,
      },
    });

    await prisma.review.create({
      data: {
        workId: work.id,
        authorId: companies[0].id,
        companyId: job1.companyId,
        workerId: worker1.id,
        rating: 5,
        comment: "Excelente profissional, muito pontual e atencioso!",
      },
    });

    await prisma.workerProfile.update({
      where: { id: worker1.id },
      data: { ratingAvg: 5, ratingCount: 1, completedJobsCount: 1 },
    });
  }

  // Pending application for the second worker on the second job
  const worker2 = workers[1].workerProfile!;
  const job2 = jobs[2];
  await prisma.application.upsert({
    where: { jobId_workerId: { jobId: job2.id, workerId: worker2.id } },
    update: {},
    create: { jobId: job2.id, workerId: worker2.id, status: "PENDING" },
  });

  console.log("Seed concluído:");
  console.log(`- Admin: admin@bico.app / senha1234`);
  console.log(`- Empresas: ${companySeeds.map((c) => c.email).join(", ")} / senha1234`);
  console.log(`- Trabalhadores: ${workerSeeds.map((w) => w.email).join(", ")} / senha1234`);
  console.log(`- ${jobs.length} bicos, 1 bico concluído com avaliação, 1 candidatura pendente.`);
  void admin;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
