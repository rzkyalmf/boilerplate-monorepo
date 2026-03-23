const VALID_STYLES = ["module", "module-prisma", "legacy", "legacy-di"];

function parseArgs(input) {
	const output = {
		name: "",
		path: "",
		style: "module",
		prismaModel: "",
		prismaImportPath: "",
		dryRun: false,
	};

	for (let index = 0; index < input.length; index += 1) {
		const token = input[index];
		if (token === "--name") {
			output.name = input[index + 1] ?? "";
			index += 1;
			continue;
		}
		if (token === "--path") {
			output.path = normalizeName(input[index + 1] ?? "");
			index += 1;
			continue;
		}
		if (token === "--style") {
			output.style = (input[index + 1] ?? "").trim().toLowerCase();
			index += 1;
			continue;
		}
		if (token === "--prisma-model") {
			output.prismaModel = (input[index + 1] ?? "").trim();
			index += 1;
			continue;
		}
		if (token === "--prisma-import-path") {
			output.prismaImportPath = (input[index + 1] ?? "").trim();
			index += 1;
			continue;
		}
		if (token === "--dry-run") {
			output.dryRun = true;
		}
	}

	return output;
}

function normalizeName(value) {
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

function toCamelCase(value) {
	const pascal = toPascalCase(value);
	return pascal ? pascal.charAt(0).toLowerCase() + pascal.slice(1) : "";
}

function normalizeStyle(style) {
	if (style === "legacy") {
		return "module";
	}
	if (style === "legacy-di") {
		return "module-prisma";
	}
	return style;
}

module.exports = {
	VALID_STYLES,
	parseArgs,
	normalizeName,
	toPascalCase,
	toCamelCase,
	normalizeStyle,
};
