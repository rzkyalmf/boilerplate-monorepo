import { NotFoundError } from "../../../../shared/errors/app-error.js";
import type { UsersRepository } from "../../infrastructure/repositories/users.repository.js";
import type {
	CreateUsersInput,
	UpdateUsersInput,
	UsersListFilters,
} from "../../infrastructure/types/users.types.js";
import { UsersDTO } from "../dtos/users.dto.js";

export class UsersService {
	constructor(private readonly repository: UsersRepository) {}

	async getAll(filters: UsersListFilters = {}) {
		return (await this.repository.findAll(filters)).map((item) =>
			new UsersDTO(item).forList(),
		);
	}

	async create(input: CreateUsersInput) {
		const item = await this.repository.create(input);
		return new UsersDTO(item).forList();
	}

	async getOne(id: string) {
		const item = await this.repository.findOne(id);
		if (!item) {
			throw new NotFoundError("Users tidak ditemukan");
		}
		return new UsersDTO(item).forList();
	}

	async update(id: string, input: UpdateUsersInput) {
		const item = await this.repository.update(id, input);
		if (!item) {
			throw new NotFoundError("Users tidak ditemukan");
		}
		return new UsersDTO(item).forList();
	}

	async delete(id: string) {
		const isDeleted = await this.repository.delete(id);
		if (!isDeleted) {
			throw new NotFoundError("Users tidak ditemukan");
		}
	}
}
