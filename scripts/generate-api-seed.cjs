const fs = require("node:fs");
const path = require("node:path");

const args = process.argv.slice(2);
const options = parseArgs(args);
const rootDir = process.cwd();
const schemaPath = path.join(rootDir, "apps", "api", "prisma", "schema.prisma");
const outputPath = path.join(rootDir, "apps", "api", "prisma", "seed.ts");

if (!fs.existsSync(schemaPath)) {
	fail("Schema Prisma tidak ditemukan di apps/api/prisma/schema.prisma.");
}

const schema = fs.readFileSync(schemaPath, "utf8");
const enums = parseEnums(schema);
const allModels = parseModels(schema);
const models = filterModels(allModels, options.model);
const modelMap = new Map(allModels.map((model) => [model.name, model]));

if (models.length === 0) {
	fail("Tidak ada model Prisma yang ditemukan di schema.");
}

const content = buildSeedFile({
	models,
	enums,
	modelMap,
	count: options.count,
});

if (options.dryRun) {
	process.stdout.write(`[dry-run] ${path.relative(rootDir, outputPath)}\n`);
	process.stdout.write("Dry run selesai.\n");
	process.exit(0);
}

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, content, "utf8");
process.stdout.write(`Updated ${path.relative(rootDir, outputPath)}\n`);
process.stdout.write("Selesai generate seed template dari schema Prisma.\n");

function parseArgs(input) {
	const modelIndex = input.indexOf("--model");
	const model =
		modelIndex >= 0 && input[modelIndex + 1]
			? input[modelIndex + 1]
			: undefined;
	const countIndex = input.indexOf("--count");
	const countRaw =
		countIndex >= 0 && input[countIndex + 1] ? input[countIndex + 1] : "1";
	const count = Number.parseInt(countRaw, 10);
	if (!Number.isInteger(count) || count < 1) {
		fail("Nilai --count harus angka bulat >= 1.");
	}
	return {
		dryRun: input.includes("--dry-run"),
		model,
		count,
	};
}

function filterModels(models, modelName) {
	if (!modelName) {
		return models;
	}
	const matched = models.filter((model) => model.name === modelName);
	if (matched.length === 0) {
		fail(`Model "${modelName}" tidak ditemukan di schema Prisma.`);
	}
	return matched;
}

function parseEnums(schemaContent) {
	const enumBlocks = Array.from(
		schemaContent.matchAll(/enum\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{([\s\S]*?)\}/g),
	);
	return enumBlocks.map((block) => {
		const enumName = block[1];
		const enumBody = block[2];
		const values = enumBody
			.split("\n")
			.map((line) => line.trim())
			.filter((line) => line && !line.startsWith("//") && !line.startsWith("@"))
			.map((line) => line.split(/\s+/)[0])
			.filter(Boolean);
		return { name: enumName, values };
	});
}

function parseModels(schemaContent) {
	const modelBlocks = Array.from(
		schemaContent.matchAll(
			/model\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{([\s\S]*?)\}/g,
		),
	);
	return modelBlocks.map((block) => {
		const modelName = block[1];
		const modelBody = block[2];
		const fields = modelBody
			.split("\n")
			.map((line) => line.trim())
			.filter(Boolean)
			.filter((line) => !line.startsWith("//"))
			.filter((line) => !line.startsWith("@@"))
			.map((line) => parseField(line))
			.filter(Boolean);
		return { name: modelName, fields };
	});
}

function parseField(line) {
	const parts = line.split(/\s+/).filter(Boolean);
	if (parts.length < 2) {
		return null;
	}
	const fieldName = parts[0];
	const fieldTypeRaw = parts[1];
	if (!/^[A-Za-z_][A-Za-z0-9_]*(\[\]|\?)?$/.test(fieldTypeRaw)) {
		return null;
	}
	const attributes = parts.slice(2).join(" ");
	const isList = fieldTypeRaw.endsWith("[]");
	const isOptional = fieldTypeRaw.endsWith("?");
	const baseType = fieldTypeRaw.replace(/\?|\[\]/g, "");
	const relation = parseRelation(attributes);
	return {
		name: fieldName,
		type: baseType,
		isList,
		isOptional,
		hasDefault: attributes.includes("@default("),
		isUpdatedAt: attributes.includes("@updatedAt"),
		isId: attributes.includes("@id"),
		relation,
	};
}

function parseRelation(attributes) {
	const relationMatch = attributes.match(/@relation\(([\s\S]*?)\)/);
	if (!relationMatch) {
		return null;
	}
	const relationBody = relationMatch[1];
	const fieldsMatch = relationBody.match(/fields\s*:\s*\[([^\]]*)\]/);
	const referencesMatch = relationBody.match(/references\s*:\s*\[([^\]]*)\]/);
	const fields = fieldsMatch
		? fieldsMatch[1]
				.split(",")
				.map((item) => item.trim())
				.filter(Boolean)
		: [];
	const references = referencesMatch
		? referencesMatch[1]
				.split(",")
				.map((item) => item.trim())
				.filter(Boolean)
		: [];
	return {
		fields,
		references,
	};
}

function buildSeedFile({ models, enums, modelMap, count }) {
	const enumMap = new Map(enums.map((item) => [item.name, item.values]));
	const lines = [];
	lines.push('import { PrismaPg } from "@prisma/adapter-pg";');
	lines.push('import { createRequire } from "node:module";');
	lines.push("");
	lines.push("const require = createRequire(import.meta.url);");
	lines.push(
		'const { PrismaClient } = require("../generated/prisma/client.js");',
	);
	lines.push(
		"const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });",
	);
	lines.push("const prisma = new PrismaClient({ adapter });");
	lines.push("");
	lines.push("async function main() {");
	for (let index = 0; index < models.length; index += 1) {
		const model = models[index];
		const modelLines = buildModelSeedLines({
			model,
			enumMap,
			modelMap,
			count,
		});
		for (const line of modelLines) {
			lines.push(`\t${line}`);
		}
		if (index < models.length - 1) {
			lines.push("");
		}
	}
	lines.push("}");
	lines.push("");
	lines.push("await main();");
	lines.push("await prisma.$disconnect();");
	lines.push("");
	return lines.join("\n");
}

function buildModelSeedLines({ model, enumMap, modelMap, count }) {
	const delegate = toCamelCase(model.name);
	const requiredFields = model.fields.filter((field) =>
		shouldIncludeInCreate(field, enumMap),
	);
	const idField = model.fields.find((field) => field.isId && !field.isList);
	const relationFieldValues = buildRelationFieldValues({
		model,
		modelMap,
		count,
	});
	const modelLines = [];
	for (let rowIndex = 1; rowIndex <= count; rowIndex += 1) {
		const dataEntries = requiredFields.map((field) => {
			return `${field.name}: ${buildFieldValue({
				field,
				enumMap,
				modelName: model.name,
				rowIndex,
				relationFieldValues,
			})}`;
		});
		if (idField && idField.type === "String") {
			const fixedId = `${toKebabCase(model.name)}-seed-${rowIndex}`;
			modelLines.push(`await prisma.${delegate}.upsert({`);
			modelLines.push(`\twhere: { ${idField.name}: "${fixedId}" },`);
			modelLines.push(`\tupdate: {},`);
			modelLines.push(`\tcreate: {`);
			modelLines.push(`\t\t${idField.name}: "${fixedId}",`);
			for (const entry of dataEntries) {
				modelLines.push(`\t\t${entry},`);
			}
			modelLines.push(`\t},`);
			modelLines.push(`});`);
		} else {
			modelLines.push(`await prisma.${delegate}.create({`);
			modelLines.push(`\tdata: {`);
			for (const entry of dataEntries) {
				modelLines.push(`\t\t${entry},`);
			}
			modelLines.push(`\t},`);
			modelLines.push(`});`);
		}
	}
	return modelLines;
}

function buildRelationFieldValues({ model, modelMap, count }) {
	const relationFieldValues = new Map();
	for (const field of model.fields) {
		if (!field.relation || field.relation.fields.length === 0) {
			continue;
		}
		const relatedModel = modelMap.get(field.type);
		if (!relatedModel) {
			continue;
		}
		const relatedIdField = relatedModel.fields.find(
			(item) => item.isId && !item.isList,
		);
		if (!relatedIdField) {
			continue;
		}
		for (const relationFieldName of field.relation.fields) {
			const values = [];
			for (let rowIndex = 1; rowIndex <= count; rowIndex += 1) {
				values.push(
					buildSeedIdValue({
						modelName: relatedModel.name,
						idType: relatedIdField.type,
						rowIndex,
					}),
				);
			}
			relationFieldValues.set(relationFieldName, values);
		}
	}
	return relationFieldValues;
}

function buildSeedIdValue({ modelName, idType, rowIndex }) {
	if (idType === "String") {
		return `"${toKebabCase(modelName)}-seed-${rowIndex}"`;
	}
	if (idType === "Int") {
		return `${rowIndex}`;
	}
	if (idType === "BigInt") {
		return `${rowIndex}n`;
	}
	if (idType === "Float" || idType === "Decimal") {
		return `${rowIndex}`;
	}
	return `${rowIndex}`;
}

function shouldIncludeInCreate(field, enumMap) {
	if (field.isId || field.isList || field.isOptional || field.hasDefault) {
		return false;
	}
	if (field.isUpdatedAt) {
		return false;
	}
	return isScalarType(field.type) || enumMap.has(field.type);
}

function buildFieldValue({
	field,
	enumMap,
	modelName,
	rowIndex,
	relationFieldValues,
}) {
	if (relationFieldValues.has(field.name)) {
		const values = relationFieldValues.get(field.name);
		return values[rowIndex - 1];
	}
	if (enumMap.has(field.type)) {
		const values = enumMap.get(field.type);
		const valueIndex = values.length > 0 ? (rowIndex - 1) % values.length : 0;
		const selectedValue = values[valueIndex] || "UNKNOWN";
		return `"${selectedValue}"`;
	}
	if (field.type === "String") {
		if (field.name.toLowerCase().includes("email")) {
			return `"${toKebabCase(modelName)}.seed.${rowIndex}@example.com"`;
		}
		return `"${toStartCase(field.name)} ${toStartCase(modelName)} Seed ${rowIndex}"`;
	}
	if (field.type === "Int") {
		return `${rowIndex}`;
	}
	if (field.type === "BigInt") {
		return `${rowIndex}n`;
	}
	if (field.type === "Float" || field.type === "Decimal") {
		return `${rowIndex}`;
	}
	if (field.type === "Boolean") {
		return rowIndex % 2 === 0 ? "false" : "true";
	}
	if (field.type === "DateTime") {
		return "new Date()";
	}
	if (field.type === "Json") {
		return `{ seedIndex: ${rowIndex} }`;
	}
	if (field.type === "Bytes") {
		return `Buffer.from("seed-${rowIndex}")`;
	}
	return "undefined as never";
}

function isScalarType(type) {
	return [
		"String",
		"Int",
		"BigInt",
		"Float",
		"Decimal",
		"Boolean",
		"DateTime",
		"Json",
		"Bytes",
	].includes(type);
}

function toCamelCase(value) {
	return value ? value.charAt(0).toLowerCase() + value.slice(1) : "";
}

function toKebabCase(value) {
	return value
		.replace(/([a-z0-9])([A-Z])/g, "$1-$2")
		.replace(/[_\s]+/g, "-")
		.toLowerCase();
}

function toStartCase(value) {
	return value
		.replace(/([a-z0-9])([A-Z])/g, "$1 $2")
		.replace(/[_-]+/g, " ")
		.trim();
}

function fail(message) {
	process.stderr.write(`${message}\n`);
	process.exit(1);
}
