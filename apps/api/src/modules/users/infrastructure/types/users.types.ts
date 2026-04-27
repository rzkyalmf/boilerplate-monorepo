import type { Prisma, User } from "@prisma/client";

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
