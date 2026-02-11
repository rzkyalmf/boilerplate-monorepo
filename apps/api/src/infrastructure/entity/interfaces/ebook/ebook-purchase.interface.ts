import type { EbookPurchase } from "../../../../../generated/prisma/client.js";
import type {
	CreateEbookPurchase,
	EbookPurchaseFilters,
	EbookPurchaseWithRelations,
	UpdateEbookPurchase,
} from "../../types/ebook/ebook-purchase.type.js";

export interface IEbookPurchase {
	getAll: (
		filters?: EbookPurchaseFilters,
	) => Promise<EbookPurchaseWithRelations[]>;
	getOne: (id: string) => Promise<EbookPurchaseWithRelations>;
	create: (data: CreateEbookPurchase) => Promise<EbookPurchase>;
	update: (id: string, data: UpdateEbookPurchase) => Promise<EbookPurchase>;
	delete: (id: string) => Promise<void>;
}
