import type { Prisma } from "../../../../../generated/prisma/client.js";
import { prisma } from "../../../../../utils/prisma.js";
import type {
	CreateUsersInput,
	UpdateUsersInput,
	UsersItem,
	UsersListFilters,
} from "../types/users.types.js";

export class UsersRepository {
	async findAll(filters: UsersListFilters = {}): Promise<UsersItem[]> {
		const where: Prisma.UserWhereInput = {
			...(filters.where ?? {}),
		};

		if (filters.search) {
			(where as Record<string, unknown>).name = {
				contains: filters.search,
				mode: "insensitive",
			};
		}

		return prisma.user.findMany({
			where,
			take: filters.limit,
			skip: filters.offset,
		});
	}

	async create(input: CreateUsersInput): Promise<UsersItem> {
		return prisma.user.create({
			data: input as Prisma.UserCreateInput,
		});
	}

	async findOne(id: string): Promise<UsersItem | null> {
		return prisma.user.findUnique({
			where: { id },
		});
	}

	async update(id: string, input: UpdateUsersInput): Promise<UsersItem | null> {
		try {
			return await prisma.user.update({
				where: { id },
				data: input as Prisma.UserUpdateInput,
			});
		} catch (error) {
			if (
				error &&
				typeof error === "object" &&
				"code" in error &&
				(error as { code?: string }).code === "P2025"
			) {
				return null;
			}
			throw error;
		}
	}

	async delete(id: string): Promise<boolean> {
		try {
			await prisma.user.delete({
				where: { id },
			});
			return true;
		} catch (error) {
			if (
				error &&
				typeof error === "object" &&
				"code" in error &&
				(error as { code?: string }).code === "P2025"
			) {
				return false;
			}
			throw error;
		}
	}
}
