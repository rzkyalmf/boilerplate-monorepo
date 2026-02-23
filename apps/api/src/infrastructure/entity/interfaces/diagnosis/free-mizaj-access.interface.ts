import type { freeMizajAccess } from "../../../../../generated/prisma/client.js";

export interface IFreeMizajAccess {
	getByCode: (code: string) => Promise<freeMizajAccess | null>;
	getAllByUserId: (
		userId: string,
		page?: number,
		limit?: number,
	) => Promise<{ data: freeMizajAccess[]; total: number }>;
	updateActiveByCode: (
		code: string,
		isActive: boolean,
	) => Promise<freeMizajAccess>;
	// Update only the points value of a Free Mizaj Access record
	updatePoints: (id: string, points: number) => Promise<freeMizajAccess>;
	// Create a new Free Mizaj Access record
	create: (data: {
		code: string;
		userId: string;
		points: number;
		isActive: boolean;
	}) => Promise<freeMizajAccess>;
}
