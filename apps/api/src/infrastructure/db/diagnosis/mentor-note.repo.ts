import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	type MentorNote,
	Prisma,
	type PrismaClient,
} from "../../../../generated/prisma/client.js";
import { DBError, NotFoundError } from "../../entity/errors.js";
import { TYPES } from "../../entity/injection-tokens.js";
import type { IMentorNote } from "../../entity/interfaces/diagnosis/mentor-note.interface.js";
import type {
	CreateMentorNote,
	UpdateMentorNote,
} from "../../entity/types/diagnosis/mentor-note.type.js";

@injectable()
export class MentorNoteRepository implements IMentorNote {
	constructor(@inject(TYPES.prisma) private prisma: PrismaClient) {}

	async create(
		mizajDiagnosisResultId: string,
		data: CreateMentorNote,
	): Promise<MentorNote> {
		try {
			const note = await this.prisma.mentorNote.create({
				data: {
					mizajDiagnosisResultId,
					progressNumber: data.progressNumber ?? null,
					durationText: data.durationText ?? null,
					medicines: data.medicines ?? null,
					therapies: data.therapies ?? null,
					patientResponse: data.patientResponse ?? null,
					waScreenshotPath: data.waScreenshotPath ?? null,
					audioPath: data.audioPath ?? null,
				},
			});

			return note;
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to create mentor note in database");
			}

			throw new DBError("Unexpected error occurred while creating mentor note");
		}
	}

	async getAllByDiagnosisResultId(
		mizajDiagnosisResultId: string,
	): Promise<MentorNote[]> {
		try {
			const notes = await this.prisma.mentorNote.findMany({
				where: { mizajDiagnosisResultId },
				orderBy: { createdAt: "desc" },
			});
			return notes;
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError(
					"Failed to get mentor notes by diagnosis result id from database",
				);
			}
			throw new DBError(
				"Unexpected error occurred while getting mentor notes by diagnosis result id",
			);
		}
	}

	async getOne(id: string): Promise<MentorNote | null> {
		try {
			const note = await this.prisma.mentorNote.findUnique({
				where: { id },
			});
			return note;
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to get mentor note by id from database");
			}
			throw new DBError(
				"Unexpected error occurred while getting mentor note by id",
			);
		}
	}

	async delete(id: string): Promise<boolean> {
		try {
			await this.prisma.mentorNote.delete({
				where: { id },
			});
			return true;
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				throw new DBError("Failed to delete mentor note from database");
			}
			throw new DBError("Unexpected error occurred while deleting mentor note");
		}
	}

	async update(id: string, data: UpdateMentorNote): Promise<MentorNote> {
		try {
			const updated = await this.prisma.mentorNote.update({
				where: { id },
				data,
			});
			return updated;
		} catch (error) {
			if (error instanceof Prisma.PrismaClientKnownRequestError) {
				if (error.code === "P2025") {
					throw new NotFoundError("Mentor note not found");
				}
				throw new DBError("Failed to update mentor note in database");
			}
			throw new DBError("Unexpected error occurred while updating mentor note");
		}
	}
}
