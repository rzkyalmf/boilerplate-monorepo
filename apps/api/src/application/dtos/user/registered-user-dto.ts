import type {
	User,
	VerificationCode,
} from "../../../../generated/prisma/client.js";

type UserWithVerificationCode = User & {
	verificationCode?: Pick<VerificationCode, "code"> | null;
};

export class RegisteredUserDTO {
	private user: UserWithVerificationCode;

	constructor(user: UserWithVerificationCode) {
		this.user = user;
	}

	forList() {
		return {
			id: this.user.id,
			email: this.user.email,
			isVerified: this.user.isVerified,
			points: this.user.points,
			onBanned: this.user.onBanned,
			otpCode: this.user.verificationCode?.code ?? null,
		};
	}

	static forListMany(users: UserWithVerificationCode[]) {
		return users.map((u) => new RegisteredUserDTO(u).forList());
	}
}
