import type { Chapter } from "../../../../../generated/prisma/client.js";
import type { UpdateChapter } from "../../types/course/chapter.type.js";

// Interface Chapter
export interface IChapter {
	getAll: () => Promise<Chapter[]>;
	getAllByClassIdOrSlug: (premiumClassIdOrSlug: string) => Promise<Chapter[]>;
	getAllBySlugWithProgress: (
		slug: string,
		userId: string,
	) => Promise<Chapter[]>;
	getOne: (id: string) => Promise<Chapter>;
	getOneByTitle: (title: string, premiumClassId: string) => Promise<Chapter>;
	create: (premiumClassId: string) => Promise<Chapter>;
	update: (id: string, data: UpdateChapter) => Promise<Chapter>;
	delete: (id: string) => Promise<void>;
}
