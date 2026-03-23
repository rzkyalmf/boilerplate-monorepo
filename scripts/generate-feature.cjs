const fs = require("node:fs");
const path = require("node:path");

const VALID_APPS = ["admin", "platform", "web"];

const args = process.argv.slice(2);
const options = parseArgs(args);

if (!options.name) {
	fail(
		"Nama fitur wajib diisi. Contoh: pnpm feature:generate --app admin --name users",
	);
}

if (!options.app) {
	fail(
		"Target app wajib diisi. Contoh: pnpm feature:generate --app admin --name users",
	);
}

const featureName = normalizeFeatureName(options.name);
if (!featureName) {
	fail("Nama fitur tidak valid.");
}

const targetApps =
	options.app === "all"
		? VALID_APPS
		: options.app
				.split(",")
				.map((item) => item.trim())
				.filter(Boolean);

const invalidApps = targetApps.filter((app) => !VALID_APPS.includes(app));
if (invalidApps.length > 0) {
	fail(
		`Target app tidak valid: ${invalidApps.join(", ")}. Gunakan ${VALID_APPS.join(
			", ",
		)} atau all.`,
	);
}

const rootDir = process.cwd();
const featureTitle = toTitleCase(featureName);
const typeName = `${toPascalCase(featureName)}Summary`;
const apiFunctionName = `get${toPascalCase(featureName)}Summary`;
const componentName = `${toPascalCase(featureName)}SummaryCard`;
const routePath = `/${featureName}`;
const routeToValue = `to={"/${featureName}" as never}`;
const routeLinkLabel = `Buka ${featureTitle}`;
const routeLinkBlock = `
				<div className="mt-4">
					<Link
						${routeToValue}
						className="inline-flex rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-50"
					>
						${routeLinkLabel}
					</Link>
				</div>`;

const tasks = targetApps.map((appName) => {
	const featureRoot = path.join(
		rootDir,
		"apps",
		appName,
		"src",
		"features",
		featureName,
	);
	const files = [
		{
			filePath: path.join(featureRoot, "types", `${featureName}-summary.ts`),
			content: `export type ${typeName} = {
	title: string;
	description: string;
	updatedAt: string;
};
`,
		},
		{
			filePath: path.join(featureRoot, "api", `get-${featureName}-summary.ts`),
			content: `import type { ${typeName} } from "../types/${featureName}-summary";

export const ${apiFunctionName} = (): ${typeName} => ({
	title: "Feature ${featureTitle} ${toTitleCase(appName)}",
	description: "Template struktur fitur ${featureName} siap dipakai.",
	updatedAt: new Date().toISOString(),
});
`,
		},
		{
			filePath: path.join(
				featureRoot,
				"components",
				`${featureName}-summary-card.tsx`,
			),
			content: `import type { ${typeName} } from "../types/${featureName}-summary";

type ${componentName}Props = {
	summary: ${typeName};
};

export function ${componentName}({ summary }: ${componentName}Props) {
	return (
		<article className="rounded-lg border border-gray-200 bg-white p-4 text-left">
			<h2 className="text-base font-semibold text-gray-900">{summary.title}</h2>
			<p className="mt-1 text-sm text-gray-600">{summary.description}</p>
			<p className="mt-3 text-xs text-gray-500">
				Last update: {new Date(summary.updatedAt).toLocaleString("id-ID")}
			</p>
		</article>
	);
}
`,
		},
		{
			filePath: path.join(featureRoot, "index.ts"),
			content: `export * from "./api/get-${featureName}-summary";
export * from "./components/${featureName}-summary-card";
export * from "./types/${featureName}-summary";
`,
		},
		{
			filePath: path.join(
				rootDir,
				"apps",
				appName,
				"src",
				"routes",
				featureName,
				"index.tsx",
			),
			content: `import { createFileRoute } from "@tanstack/react-router";
import { ${apiFunctionName}, ${componentName} } from "../../features/${featureName}";

export const Route = createFileRoute("${routePath}/" as never)({
	component: RouteComponent,
});

function RouteComponent() {
	const summary = ${apiFunctionName}();

	return (
		<main className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-6">
			<section className="w-full rounded-xl border border-gray-200 p-6">
				<h1 className="text-2xl font-semibold text-gray-900">
					${featureTitle} ${toTitleCase(appName)}
				</h1>
				<p className="mt-2 text-sm text-gray-600">
					Halaman awal untuk fitur ${featureName}.
				</p>
				<div className="mt-4">
					<${componentName} summary={summary} />
				</div>
			</section>
		</main>
	);
}
`,
		},
	];

	return { appName, files };
});

const existingFiles = tasks
	.flatMap((task) => task.files.map((file) => file.filePath))
	.filter((filePath) => fs.existsSync(filePath));

if (existingFiles.length > 0) {
	fail(
		`Generator dibatalkan karena file sudah ada:\n${existingFiles
			.map((item) => `- ${path.relative(rootDir, item)}`)
			.join("\n")}`,
	);
}

const playgroundUpdates = tasks
	.map((task) => buildPlaygroundUpdate(task.appName))
	.filter((update) => update.needsUpdate);

for (const task of tasks) {
	for (const file of task.files) {
		if (options.dryRun) {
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

for (const update of playgroundUpdates) {
	if (options.dryRun) {
		process.stdout.write(
			`[dry-run] ${path.relative(rootDir, update.filePath)}\n`,
		);
		continue;
	}
	fs.writeFileSync(update.filePath, update.content, "utf8");
	process.stdout.write(`Updated ${path.relative(rootDir, update.filePath)}\n`);
}

process.stdout.write(
	options.dryRun
		? "Dry run selesai.\n"
		: `Selesai membuat feature "${featureName}" untuk ${targetApps.join(", ")}.\n`,
);

function buildPlaygroundUpdate(appName) {
	const filePath = path.join(
		rootDir,
		"apps",
		appName,
		"src",
		"routes",
		"playground",
		"index.tsx",
	);
	if (!fs.existsSync(filePath)) {
		fail(
			`File playground tidak ditemukan: ${path.relative(rootDir, filePath)}`,
		);
	}
	const existingContent = fs.readFileSync(filePath, "utf8");
	if (existingContent.includes(routeToValue)) {
		return {
			filePath,
			content: existingContent,
			needsUpdate: false,
		};
	}

	let contentWithLinkImport = existingContent;
	if (
		contentWithLinkImport.includes(
			'import { createFileRoute } from "@tanstack/react-router";',
		)
	) {
		contentWithLinkImport = contentWithLinkImport.replace(
			'import { createFileRoute } from "@tanstack/react-router";',
			'import { createFileRoute, Link } from "@tanstack/react-router";',
		);
	}

	if (!contentWithLinkImport.includes("Link")) {
		fail(
			`Import Link tidak dapat ditambahkan otomatis: ${path.relative(rootDir, filePath)}`,
		);
	}

	if (!contentWithLinkImport.includes("</section>")) {
		fail(
			`Tag </section> tidak ditemukan untuk menyisipkan link: ${path.relative(rootDir, filePath)}`,
		);
	}

	const updatedContent = contentWithLinkImport.replace(
		"</section>",
		`${routeLinkBlock}
			</section>`,
	);

	return {
		filePath,
		content: updatedContent,
		needsUpdate: true,
	};
}

function parseArgs(input) {
	const output = {
		app: "",
		name: "",
		dryRun: false,
	};

	for (let index = 0; index < input.length; index += 1) {
		const token = input[index];
		if (token === "--app") {
			output.app = input[index + 1] ?? "";
			index += 1;
			continue;
		}
		if (token === "--name") {
			output.name = input[index + 1] ?? "";
			index += 1;
			continue;
		}
		if (token === "--dry-run") {
			output.dryRun = true;
		}
	}

	return output;
}

function normalizeFeatureName(value) {
	return value
		.toLowerCase()
		.trim()
		.replace(/[^a-z0-9-]/g, "-")
		.replace(/-{2,}/g, "-")
		.replace(/^-+|-+$/g, "");
}

function toPascalCase(value) {
	return value
		.split("-")
		.filter(Boolean)
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join("");
}

function toTitleCase(value) {
	return value
		.split("-")
		.filter(Boolean)
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(" ");
}

function fail(message) {
	process.stderr.write(`${message}\n`);
	process.exit(1);
}
