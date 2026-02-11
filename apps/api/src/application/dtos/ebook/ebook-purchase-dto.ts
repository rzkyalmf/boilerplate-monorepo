import type { EbookPurchaseWithRelations } from "../../../infrastructure/entity/types/ebook/ebook-purchase.type.js";

export class EbookPurchaseDTO {
	private purchase: EbookPurchaseWithRelations;

	constructor(purchase: EbookPurchaseWithRelations) {
		this.purchase = purchase;
	}

	forAdminList() {
		return {
			purchaseId: this.purchase.id,
			userId: this.purchase.userId,
			ebookId: this.purchase.ebookId,
			status: this.purchase.status,
			amount: this.purchase.amount,
			paymentProofPath: this.purchase.paymentProofPath,
			createdAt: this.purchase.createdAt,
			updatedAt: this.purchase.updatedAt,
			user: {
				id: this.purchase.user.id,
				name: this.purchase.user.name,
				email: this.purchase.user.email,
			},
			ebook: {
				id: this.purchase.ebook.id,
				title: this.purchase.ebook.title,
				slug: this.purchase.ebook.slug,
				price: this.purchase.ebook.price,
				code: this.purchase.ebook.code,
				author: this.purchase.ebook.author,
				pages: this.purchase.ebook.pages,
				publishYear: this.purchase.ebook.publishYear,
			},
		};
	}
}
