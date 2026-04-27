const { fail } = require("./fail.cjs");

function updateMainTs({ content, importLine, routeUseToken }) {
	let nextContent = content;
	let needsUpdate = false;

	if (!nextContent.includes(importLine)) {
		const lines = nextContent.split("\n");
		const importLines = lines.filter((line) => line.startsWith("import "));
		const insertAt = importLines.length;
		lines.splice(insertAt, 0, importLine);
		nextContent = lines.join("\n");
		needsUpdate = true;
	}

	if (!nextContent.includes(routeUseToken)) {
		const lines = nextContent.split("\n");
		const groupStartIndex = lines.findIndex((line) =>
			line.includes('.group("/api/v1", (group) =>'),
		);
		if (groupStartIndex === -1) {
			fail(
				'Format main.ts tidak dikenali untuk menambahkan route ke group "/api/v1".',
			);
		}

		const groupBodyLineIndex = lines.findIndex(
			(line, index) => index >= groupStartIndex && line.includes("group.use("),
		);
		if (groupBodyLineIndex === -1) {
			fail(
				'Body group "/api/v1" tidak dikenali untuk menambahkan route .use(...).',
			);
		}

		const groupBodyLine = lines[groupBodyLineIndex];
		if (groupBodyLine.includes(routeUseToken)) {
			return {
				content: nextContent,
				needsUpdate,
			};
		}

		const withTrailingComma = groupBodyLine.match(/,\s*$/);
		if (!withTrailingComma) {
			fail(
				'Format chain group "/api/v1" tidak dikenali (expected trailing comma).',
			);
		}
		lines[groupBodyLineIndex] = groupBodyLine.replace(
			/,\s*$/,
			`${routeUseToken},`,
		);
		nextContent = lines.join("\n");
		needsUpdate = true;
	}

	return {
		content: nextContent,
		needsUpdate,
	};
}

module.exports = {
	updateMainTs,
};
