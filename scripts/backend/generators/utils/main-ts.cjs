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
		const groupLineIndex = lines.findIndex((line) =>
			line.includes('.group("/api/v1", (group) => group'),
		);
		if (groupLineIndex === -1) {
			fail(
				'Format main.ts tidak dikenali untuk menambahkan route ke group "/api/v1".',
			);
		}
		const groupLine = lines[groupLineIndex];
		const closeIndex = groupLine.lastIndexOf(")");
		if (closeIndex === -1) {
			fail(
				"Format group route di main.ts tidak dikenali untuk menambahkan .use(router).",
			);
		}
		lines[groupLineIndex] =
			`${groupLine.slice(0, closeIndex)}${routeUseToken}${groupLine.slice(closeIndex)}`;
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
