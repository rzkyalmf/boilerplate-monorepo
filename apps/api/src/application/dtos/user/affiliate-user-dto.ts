import type { User } from "../../../../generated/prisma/client.js";

export class AffiliateUserDTO {
	private user: User;

	constructor(user: User) {
		this.user = user;
	}

	forList() {
		return {
			id: this.user.id,
			name: this.user.name,
			email: this.user.email,
			affiliateStatus: this.user.affiliateStatus,
		};
	}

	static forListAll(users: User[]) {
		return users.map((user) => new AffiliateUserDTO(user).forList());
	}
}
