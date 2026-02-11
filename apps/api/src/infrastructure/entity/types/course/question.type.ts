import type { UpdateChoice } from "./choice.type.js";

export type UpdateQuestion = {
	text?: string;
	choices?: UpdateChoice[];
};
