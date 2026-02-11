import type { AffiliateCode } from "../../../../../generated/prisma/client.js";
import type {
	AffiliateCodeWithRelations,
	CreateAffiliateCode,
	UpdateAffiliateCode,
} from "../../types/affiliate/affiliate-code.type.js";

export interface IAffiliateCode {
	getByUserId: (userId: string) => Promise<AffiliateCodeWithRelations | null>;
	getOne: (id: string) => Promise<AffiliateCodeWithRelations | null>;
	getByCode: (code: string) => Promise<AffiliateCodeWithRelations | null>;
	create: (data: CreateAffiliateCode) => Promise<AffiliateCode>;
	update: (id: string, data: UpdateAffiliateCode) => Promise<AffiliateCode>;
	incrementClicks: (code: string) => Promise<AffiliateCode | null>;
	incrementConversions: (
		affiliateCodeId: string,
	) => Promise<AffiliateCode | null>;
}
