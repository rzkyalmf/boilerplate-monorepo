const fs = require("node:fs");
const path = require("node:path");
const { fail } = require("./fail.cjs");

function ensurePrismaModelExists({ rootDir, prismaModel }) {
	const schemaPath = path.join(
		rootDir,
		"apps",
		"api",
		"prisma",
		"schema.prisma",
	);
	if (!fs.existsSync(schemaPath)) {
		fail(
			`Schema Prisma tidak ditemukan di ${path.relative(
				rootDir,
				schemaPath,
			)}. Buat schema/model dulu sebelum generate style legacy-di/module-prisma.`,
		);
	}

	const schemaContent = fs.readFileSync(schemaPath, "utf8");
	const pattern = new RegExp(`\\bmodel\\s+${escapeRegex(prismaModel)}\\b`);
	if (!pattern.test(schemaContent)) {
		fail(
			`Model Prisma "${prismaModel}" tidak ditemukan di ${path.relative(
				rootDir,
				schemaPath,
			)}. Tambahkan model tersebut dulu, lalu jalankan generator lagi.`,
		);
	}
}

function escapeRegex(input) {
	return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
	ensurePrismaModelExists,
};
