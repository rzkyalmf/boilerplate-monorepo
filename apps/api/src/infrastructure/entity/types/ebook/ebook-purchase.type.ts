import type {
	EbookPurchase,
	EbookPurchaseStatus,
	Prisma,
} from "../../../../../generated/prisma/client.js";

export type CreateEbookPurchase = Pick<
	EbookPurchase,
	"userId" | "ebookId" | "amount" | "paymentProofPath"
> & {
	status?: EbookPurchaseStatus;
};

export type UpdateEbookPurchase = Partial<EbookPurchase>;

export interface EbookPurchaseFilters {
	userId?: string;
	ebookId?: string;
	status?: EbookPurchaseStatus;
}

export type EbookPurchaseWithRelations = Prisma.EbookPurchaseGetPayload<{
	include: {
		user: { select: { id: true; name: true; email: true } };
		ebook: {
			select: {
				id: true;
				title: true;
				slug: true;
				price: true;
				code: true;
				author: true;
				pages: true;
				publishYear: true;
			};
		};
		reviewedBy: { select: { id: true; name: true; email: true } };
	};
}>;
