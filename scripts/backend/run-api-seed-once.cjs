const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const args = process.argv.slice(2);
const options = parseArgs(args);
const rootDir = process.cwd();
const seedPath = path.join(rootDir, "apps", "api", "prisma", "seed.ts");
const hadExistingSeed = fs.existsSync(seedPath);
const previousSeedContent = hadExistingSeed
	? fs.readFileSync(seedPath, "utf8")
	: undefined;

try {
	runStep(
		"generate-seed",
		buildGenerateArgs(options.model, options.count),
		rootDir,
	);
	runStep("db-seed", ["--filter", "api", "db:seed"], rootDir);
	if (options.cleanup) {
		cleanupSeedFile({ seedPath, hadExistingSeed, previousSeedContent });
		process.stdout.write(
			"Seed file dibersihkan setelah proses seed selesai.\n",
		);
	}
	process.stdout.write("Selesai menjalankan seed sekali pakai.\n");
} catch (error) {
	if (options.cleanup) {
		cleanupSeedFile({ seedPath, hadExistingSeed, previousSeedContent });
	}
	throw error;
}

function parseArgs(input) {
	const modelIndex = input.indexOf("--model");
	const model =
		modelIndex >= 0 && input[modelIndex + 1]
			? input[modelIndex + 1]
			: undefined;
	const countIndex = input.indexOf("--count");
	const countRaw =
		countIndex >= 0 && input[countIndex + 1]
			? input[countIndex + 1]
			: undefined;
	const count = countRaw ? Number.parseInt(countRaw, 10) : undefined;
	if (typeof count !== "undefined" && (!Number.isInteger(count) || count < 1)) {
		throw new Error("Nilai --count harus angka bulat >= 1.");
	}
	return {
		model,
		count,
		cleanup: input.includes("--cleanup"),
	};
}

function buildGenerateArgs(model, count) {
	const commandArgs = ["api:seed:generate"];
	if (model || typeof count !== "undefined") {
		commandArgs.push("--");
	}
	if (model) {
		commandArgs.push("--model", model);
	}
	if (typeof count !== "undefined") {
		commandArgs.push("--count", String(count));
	}
	return commandArgs;
}

function runStep(stepName, commandArgs, cwd) {
	const result = spawnSync("pnpm", commandArgs, {
		cwd,
		stdio: "inherit",
	});
	if (result.status !== 0) {
		process.exitCode = result.status || 1;
		throw new Error(`Step "${stepName}" gagal.`);
	}
}

function cleanupSeedFile({ seedPath, hadExistingSeed, previousSeedContent }) {
	if (hadExistingSeed && typeof previousSeedContent === "string") {
		fs.writeFileSync(seedPath, previousSeedContent, "utf8");
		return;
	}
	if (fs.existsSync(seedPath)) {
		fs.rmSync(seedPath);
	}
}
