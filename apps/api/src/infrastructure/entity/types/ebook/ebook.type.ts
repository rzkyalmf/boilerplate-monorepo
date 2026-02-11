export type EbookEntity = {
	id: string;
	title: string;
	slug: string;
	description: string | null;
	price: number;
	code: string | null;
	author: string | null;
	pages: number | null;
	publishYear: number | null;
	filePath: string;
	samplePdf: string | null;
	coverPath: string | null;
	isActive: boolean;
	createdAt: Date;
	updatedAt: Date;
};

export type CreateEbook = Omit<EbookEntity, "id" | "createdAt" | "updatedAt">;
export type UpdateEbook = Partial<EbookEntity>;
