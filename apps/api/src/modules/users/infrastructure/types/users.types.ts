import type { Prisma, User } from "../../../../../generated/prisma/client.js";

export type UsersItem = User;
export type CreateUsersInput = Partial<
	Omit<User, "id" | "createdAt" | "updatedAt">
>;
export type UpdateUsersInput = Partial<User>;
export type UsersListFilters = {
	search?: string;
	limit?: number;
	offset?: number;
	where?: Prisma.UserWhereInput;
};
