const fs = require("node:fs");
const path = require("node:path");
const {
	buildModuleStyleFiles,
} = require("./generators/build-module-style-files.cjs");
const {
	buildModulePrismaStyleFiles,
} = require("./generators/build-module-prisma-style-files.cjs");
const {
	VALID_STYLES,
	parseArgs,
	normalizeName,
	toPascalCase,
	toCamelCase,
	normalizeStyle,
} = require("./generators/utils/cli.cjs");
const {
	ensureNoExistingFiles,
	writeFiles,
	writeUpdate,
	ensureFileExists,
} = require("./generators/utils/io.cjs");
const { updateMainTs } = require("./generators/utils/main-ts.cjs");
const {
	ensurePrismaModelExists,
} = require("./generators/utils/prisma-guard.cjs");
const { fail } = require("./generators/utils/fail.cjs");

const args = process.argv.slice(2);
const options = parseArgs(args);

if (!options.name) {
	fail(
		"Nama module wajib diisi. Contoh: pnpm api:module:generate --name users",
	);
}

const moduleName = normalizeName(options.name);
if (!moduleName) {
	fail("Nama module tidak valid.");
}

if (!VALID_STYLES.includes(options.style)) {
	fail(`Style tidak valid. Gunakan salah satu: ${VALID_STYLES.join(", ")}`);
}

const rootDir = process.cwd();
const apiRoot = path.join(rootDir, "apps", "api", "src");
const modulePascal = toPascalCase(moduleName);
const moduleCamel = toCamelCase(moduleName);
const routePath = options.path || moduleName;
const effectiveStyle = normalizeStyle(options.style);

if (!fs.existsSync(apiRoot)) {
	fail("apps/api/src tidak ditemukan.");
}

if (effectiveStyle === "module-prisma" && !options.prismaModel) {
	fail(
		"Untuk style legacy-di/module-prisma, isi --prisma-model. Contoh: pnpm api:module:generate --name users --style module-prisma --prisma-model User",
	);
}

if (effectiveStyle === "module-prisma") {
	ensurePrismaModelExists({
		rootDir,
		prismaModel: options.prismaModel,
	});
}

if (effectiveStyle === "module") {
	generateModuleStyle({
		rootDir,
		apiRoot,
		moduleName,
		modulePascal,
		moduleCamel,
		routePath,
		options,
	});
} else {
	generateModulePrismaStyle({
		rootDir,
		apiRoot,
		moduleName,
		modulePascal,
		moduleCamel,
		routePath,
		options,
	});
}

process.stdout.write(
	options.dryRun
		? "Dry run selesai.\n"
		: `Selesai membuat module API "${moduleName}" (style: ${options.style}).\n`,
);

function generateModuleStyle({
	rootDir,
	apiRoot,
	moduleName,
	modulePascal,
	moduleCamel,
	routePath,
	options,
}) {
	const files = buildModuleStyleFiles({
		rootDir,
		apiRoot,
		moduleName,
		modulePascal,
		moduleCamel,
		routePath,
	});

	writeModuleFilesAndWireMain({
		files,
		rootDir,
		apiRoot,
		moduleName,
		moduleCamel,
		options,
	});
}

function generateModulePrismaStyle({
	rootDir,
	apiRoot,
	moduleName,
	modulePascal,
	moduleCamel,
	routePath,
	options,
}) {
	const prismaModel = options.prismaModel;
	const prismaDelegate = toCamelCase(prismaModel);
	const prismaImportPath =
		options.prismaImportPath || "../../../../../generated/prisma/client.js";

	const files = buildModulePrismaStyleFiles({
		rootDir,
		apiRoot,
		moduleName,
		modulePascal,
		moduleCamel,
		routePath,
		prismaModel,
		prismaDelegate,
		prismaImportPath,
	});

	writeModuleFilesAndWireMain({
		files,
		rootDir,
		apiRoot,
		moduleName,
		moduleCamel,
		options,
	});
}

function writeModuleFilesAndWireMain({
	files,
	rootDir,
	apiRoot,
	moduleName,
	moduleCamel,
	options,
}) {
	ensureNoExistingFiles({ files, rootDir });
	writeFiles({ files, rootDir, dryRun: options.dryRun });

	const routeExportName = `${moduleCamel}Routes`;
	const mainTsPath = path.join(apiRoot, "main.ts");
	ensureFileExists(mainTsPath, "apps/api/src/main.ts tidak ditemukan.");
	const mainTsContent = fs.readFileSync(mainTsPath, "utf8");
	const importLine = `import { ${routeExportName} } from "./modules/${moduleName}/index.js";`;
	const updatedMainTs = updateMainTs({
		content: mainTsContent,
		importLine,
		routeUseToken: `.use(${routeExportName})`,
	});
	writeUpdate({
		filePath: mainTsPath,
		content: updatedMainTs.content,
		needsUpdate: updatedMainTs.needsUpdate,
		rootDir,
		dryRun: options.dryRun,
	});
}
