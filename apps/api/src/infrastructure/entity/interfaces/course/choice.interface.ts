import type { Choice } from "../../../../../generated/prisma/client.js";
import type { UpdateChoice } from "../../types/course/choice.type.js";

export interface IChoice {
	getAll: () => Promise<Choice[]>;
	getOne: (id: string) => Promise<Choice>;
	create: (questionId: string) => Promise<Choice>;
	update(id: string, data: Omit<UpdateChoice, "id">): Promise<Choice>;
	delete: (questionId: string) => Promise<void>;
}
