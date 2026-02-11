import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	Prisma,
	type PrismaClient,
} from "../../../../../generated/prisma/client.js";
import { DBError } from "../../../entity/errors.js";
import { TYPES } from "../../../entity/injection-tokens.js";
import type {
	CreateQnaAnswer,
	CreateQnaThread,
	UpdateQnaAnswer,
	UpdateQnaThread,
} from "../../../entity/types/course/qna.type.js";

@injectable()
export class QnaRepository {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async createThread(data: CreateQnaThread) {
		try {
			const thread = await this.prisma.qnaThread.create({
				data,
			});
			return thread;
		} catch (error) {
			console.error(`${this.constructor.name}.createThread failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2003") {
					throw new DBError("Relasi PremiumClass atau User tidak valid");
				}
				throw new DBError("Gagal membuat QnA thread di database");
			}
			throw new DBError("Unexpected error occurred while creating QnA thread");
		}
	}

	async createAnswer(data: CreateQnaAnswer) {
		try {
			const answer = await this.prisma.qnaAnswer.create({
				data,
				include: {
					responder: { select: { id: true, name: true } },
				},
			});
			return answer;
		} catch (error) {
			console.error(`${this.constructor.name}.createAnswer failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2003") {
					throw new DBError("Relasi QnA Thread atau User tidak valid");
				}
				throw new DBError("Gagal membuat QnA answer di database");
			}
			throw new DBError("Unexpected error occurred while creating QnA answer");
		}
	}

	async getThreadById(id: string) {
		try {
			const thread = await this.prisma.qnaThread.findUnique({ where: { id } });
			return thread;
		} catch (error) {
			console.error(`${this.constructor.name}.getThreadById failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Gagal mengambil QnA thread dari database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving QnA thread",
			);
		}
	}

	async getAllByPremiumClassId(premiumClassId: string) {
		try {
			const threads = await this.prisma.qnaThread.findMany({
				where: { premiumClassId },
				include: {
					answers: {
						include: {
							responder: { select: { id: true, name: true } },
						},
					},
					asker: {
						select: {
							id: true,
							name: true,
							premiumClassAccess: {
								where: {
									batchPremiumClass: { is: { premiumClassId } },
								},
								orderBy: { createdAt: "desc" },
								take: 1,
								select: {
									batchPremiumClass: {
										select: {
											batch: { select: { id: true, batchName: true } },
										},
									},
								},
							},
						},
					},
					premiumClass: {
						select: {
							batchPremiumClass: {
								orderBy: { createdAt: "desc" },
								take: 1,
								select: {
									batch: { select: { id: true, batchName: true } },
								},
							},
						},
					},
				},
				orderBy: { createdAt: "desc" },
			});
			return threads;
		} catch (error) {
			console.error(
				`${this.constructor.name}.getAllByPremiumClassId failed:`,
				error,
			);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Gagal mengambil daftar QnA thread dari database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving QnA threads by premium class",
			);
		}
	}

	async updateThread(id: string, data: UpdateQnaThread) {
		try {
			const updated = await this.prisma.qnaThread.update({
				where: { id },
				data,
			});
			return updated;
		} catch (error) {
			console.error(`${this.constructor.name}.updateThread failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new DBError("QnA thread tidak ditemukan");
				}
				throw new DBError("Gagal memperbarui QnA thread di database");
			}
			throw new DBError("Unexpected error occurred while updating QnA thread");
		}
	}

	async updateAnswer(id: string, data: UpdateQnaAnswer) {
		try {
			const updated = await this.prisma.qnaAnswer.update({
				where: { id },
				data,
				include: {
					responder: { select: { id: true, name: true } },
				},
			});
			return updated;
		} catch (error) {
			console.error(`${this.constructor.name}.updateAnswer failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new DBError("QnA answer tidak ditemukan");
				}
				throw new DBError("Gagal memperbarui QnA answer di database");
			}
			throw new DBError("Unexpected error occurred while updating QnA answer");
		}
	}

	async getAnswerById(id: string) {
		try {
			const answer = await this.prisma.qnaAnswer.findUnique({
				where: { id },
				include: {
					responder: { select: { id: true, name: true } },
				},
			});
			return answer;
		} catch (error) {
			console.error(`${this.constructor.name}.getAnswerById failed:`, error);
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Gagal mengambil QnA answer dari database");
			}
			throw new DBError(
				"Unexpected error occurred while retrieving QnA answer",
			);
		}
	}
}
