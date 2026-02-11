import type { PointTransaction } from "../../../../generated/prisma/client.js";

export interface PointTransactionDTO {
	id: string;
	createdAt: Date;
	type: PointTransaction["type"];
	amount: number;
	note: string | null;
}

export const toPointTransactionDTO = (
	trx: PointTransaction,
): PointTransactionDTO => ({
	id: trx.id,
	createdAt: trx.createdAt,
	type: trx.type,
	amount: trx.amount,
	note: trx.note,
});
