import type { UsersItem } from "../../infrastructure/types/users.types.js";

export class UsersDTO {
	constructor(private readonly item: UsersItem) {}

	forList() {
		return this.item;
	}
}
