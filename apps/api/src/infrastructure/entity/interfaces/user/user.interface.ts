import type {
	AffiliateStatus,
	User,
} from "../../../../../generated/prisma/client.js";
import type { CreateUser, UpdateUser } from "../../types/user/user.type.js";

// Interface User
export interface IUser {
	getOne: (userIdOrEmail: string) => Promise<User>;
	getAllByAffiliateStatus: (status: AffiliateStatus) => Promise<User[]>;
	countActive: () => Promise<number>;
	checkEmailExists: (email: string) => Promise<User | null>;
	create: (data: CreateUser) => Promise<User>;
	update: (id: string, data: UpdateUser) => Promise<User>;
	delete: (id: string) => Promise<void>;
}
