import type {
	Batch,
	BatchPremiumClass,
	Chapter,
	Lesson,
	PremiumClass,
	PremiumClassAccess,
} from "../../../../../generated/prisma/client.js";
import type {
	CreatePremiumClass,
	CreatePremiumClassAccess,
	UpdatePremiumClass,
	UpdatePremiumClassAccess,
} from "../../types/course/premium-class.type.js";

// Interface Premium Class
export interface IPremiumClass {
	getAll: () => Promise<PremiumClass[]>;
	countAll: () => Promise<number>;
	getOne: (id: string) => Promise<PremiumClass>;
	getOneBySlug: (slug: string) => Promise<PremiumClass>;
	create: (data: CreatePremiumClass) => Promise<PremiumClass>;
	update: (id: string, data: UpdatePremiumClass) => Promise<PremiumClass>;
	delete: (id: string) => Promise<void>;
}

export interface IPremiumClassAccess {
	getAll: () => Promise<PremiumClassAccess[]>;
	getAllWithUserId: (userId: string) => Promise<
		(PremiumClassAccess & {
			batchPremiumClass?: BatchPremiumClass & {
				premiumClass: PremiumClass & {
					chapter: (Chapter & {
						lessons: Lesson[];
						exams?: {
							id: string;
							isLocked: boolean;
						} | null;
					})[];
				};
				batch: Batch;
			};
		})[]
	>;
	getOne: (id: string) => Promise<PremiumClassAccess>;
	create: (data: CreatePremiumClassAccess) => Promise<Batch>;
	update: (id: string, data: UpdatePremiumClassAccess) => Promise<Batch>;
	delete: (id: string) => Promise<void>;

	findByUserIdAndBatchPremiumClassId: (
		userId: string,
		batchPremiumClassId: string,
	) => Promise<PremiumClassAccess>;
	bannedActive: (
		id: string,
		userId: string,
		batchPremiumClassId: string,
	) => Promise<PremiumClassAccess>;
	findByUserId: (userId: string) => Promise<PremiumClassAccess[]>;
}
