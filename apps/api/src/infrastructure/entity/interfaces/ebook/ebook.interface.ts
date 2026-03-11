import type {
	CreateEbook,
	EbookEntity,
	UpdateEbook,
} from "../../types/ebook/ebook.type.js";

export interface IEbook {
	getAll: () => Promise<EbookEntity[]>;
	countAll: () => Promise<number>;
	getOne: (slugOrId: string) => Promise<EbookEntity>;
	getOneByTitle: (title: string) => Promise<EbookEntity | null>;
	create: (data: CreateEbook) => Promise<EbookEntity>;
	update: (id: string, data: UpdateEbook) => Promise<EbookEntity>;
	delete: (id: string) => Promise<void>;
}
