import type { MizajType } from "../../../../../generated/prisma/client.js";

export type UpdateMizajCategory = Partial<{
	type: MizajType;
	details: string | null;
}>;
