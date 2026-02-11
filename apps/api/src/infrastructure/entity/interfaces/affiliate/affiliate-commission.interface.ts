import type { AffiliateCommission } from "../../../../../generated/prisma/client.js";
import type {
	CreateAffiliateCommission,
	UpdateAffiliateCommission,
} from "../../types/affiliate/affiliate-commission.type.js";

export interface IAffiliateCommission {
	create: (data: CreateAffiliateCommission) => Promise<AffiliateCommission>;
	update: (
		id: string,
		data: UpdateAffiliateCommission,
	) => Promise<AffiliateCommission>;
}
