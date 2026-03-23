import { createRequire } from "node:module";
import { PrismaPg } from "@prisma/adapter-pg";

const require = createRequire(import.meta.url);
const { PrismaClient } = require("../generated/prisma/client.js");
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
	await prisma.user.upsert({
		where: { id: "user-seed-1" },
		update: {},
		create: {
			id: "user-seed-1",
			name: "name User Seed 1",
			email: "user.seed.1@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-2" },
		update: {},
		create: {
			id: "user-seed-2",
			name: "name User Seed 2",
			email: "user.seed.2@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-3" },
		update: {},
		create: {
			id: "user-seed-3",
			name: "name User Seed 3",
			email: "user.seed.3@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-4" },
		update: {},
		create: {
			id: "user-seed-4",
			name: "name User Seed 4",
			email: "user.seed.4@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-5" },
		update: {},
		create: {
			id: "user-seed-5",
			name: "name User Seed 5",
			email: "user.seed.5@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-6" },
		update: {},
		create: {
			id: "user-seed-6",
			name: "name User Seed 6",
			email: "user.seed.6@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-7" },
		update: {},
		create: {
			id: "user-seed-7",
			name: "name User Seed 7",
			email: "user.seed.7@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-8" },
		update: {},
		create: {
			id: "user-seed-8",
			name: "name User Seed 8",
			email: "user.seed.8@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-9" },
		update: {},
		create: {
			id: "user-seed-9",
			name: "name User Seed 9",
			email: "user.seed.9@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-10" },
		update: {},
		create: {
			id: "user-seed-10",
			name: "name User Seed 10",
			email: "user.seed.10@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-11" },
		update: {},
		create: {
			id: "user-seed-11",
			name: "name User Seed 11",
			email: "user.seed.11@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-12" },
		update: {},
		create: {
			id: "user-seed-12",
			name: "name User Seed 12",
			email: "user.seed.12@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-13" },
		update: {},
		create: {
			id: "user-seed-13",
			name: "name User Seed 13",
			email: "user.seed.13@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-14" },
		update: {},
		create: {
			id: "user-seed-14",
			name: "name User Seed 14",
			email: "user.seed.14@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-15" },
		update: {},
		create: {
			id: "user-seed-15",
			name: "name User Seed 15",
			email: "user.seed.15@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-16" },
		update: {},
		create: {
			id: "user-seed-16",
			name: "name User Seed 16",
			email: "user.seed.16@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-17" },
		update: {},
		create: {
			id: "user-seed-17",
			name: "name User Seed 17",
			email: "user.seed.17@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-18" },
		update: {},
		create: {
			id: "user-seed-18",
			name: "name User Seed 18",
			email: "user.seed.18@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-19" },
		update: {},
		create: {
			id: "user-seed-19",
			name: "name User Seed 19",
			email: "user.seed.19@example.com",
		},
	});
	await prisma.user.upsert({
		where: { id: "user-seed-20" },
		update: {},
		create: {
			id: "user-seed-20",
			name: "name User Seed 20",
			email: "user.seed.20@example.com",
		},
	});
}

await main();
await prisma.$disconnect();
