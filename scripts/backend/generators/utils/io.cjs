const fs = require("node:fs");
const path = require("node:path");
const { fail } = require("./fail.cjs");

function ensureNoExistingFiles({ files, rootDir }) {
	const existingFiles = files
		.map((file) => file.filePath)
		.filter((filePath) => fs.existsSync(filePath));
	if (existingFiles.length > 0) {
		fail(
			`Generator dibatalkan karena file sudah ada:\n${existingFiles
				.map((item) => `- ${path.relative(rootDir, item)}`)
				.join("\n")}`,
		);
	}
}

function writeFiles({ files, rootDir, dryRun }) {
	for (const file of files) {
		if (dryRun) {
			process.stdout.write(
				`[dry-run] ${path.relative(rootDir, file.filePath)}\n`,
			);
			continue;
		}
		fs.mkdirSync(path.dirname(file.filePath), { recursive: true });
		fs.writeFileSync(file.filePath, file.content, "utf8");
		process.stdout.write(`Created ${path.relative(rootDir, file.filePath)}\n`);
	}
}

function writeUpdate({ filePath, content, needsUpdate, rootDir, dryRun }) {
	if (!needsUpdate) {
		return;
	}
	if (dryRun) {
		process.stdout.write(
			`[dry-run] update ${path.relative(rootDir, filePath)}\n`,
		);
		return;
	}
	fs.writeFileSync(filePath, content, "utf8");
	process.stdout.write(`Updated ${path.relative(rootDir, filePath)}\n`);
}

function ensureFileExists(filePath, message) {
	if (!fs.existsSync(filePath)) {
		fail(message);
	}
}

module.exports = {
	ensureNoExistingFiles,
	writeFiles,
	writeUpdate,
	ensureFileExists,
};
