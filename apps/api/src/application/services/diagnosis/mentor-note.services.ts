import * as crypto from "node:crypto";
import "reflect-metadata";

import { inject, injectable } from "inversify";
import {
	DBError,
	NotFoundError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { IMentorNote } from "../../../infrastructure/entity/interfaces/diagnosis/mentor-note.interface.js";
import type { IMizajDiagnosisResult } from "../../../infrastructure/entity/interfaces/diagnosis/mizaj-diagnosis-result.interface.js";
import { StorageServices } from "../../communications/storage/storage.services.js";

@injectable()
export class MentorNoteServices {
	constructor(
		@inject(TYPES.mizajDiagnosisResultRepo)
		private mizajDiagnosisResultRepo: IMizajDiagnosisResult,
		@inject(TYPES.mentorNoteRepo) private mentorNoteRepo: IMentorNote,
		@inject(StorageServices) private storageServices: StorageServices,
	) {}

	async createMentorNote(args: {
		slug: string;
		progressNumber?: number;
		durationText?: string;
		medicines?: string;
		therapies?: string;
		patientResponse?: string;
		whatsappScreenshot?: File;
		audioFile?: File;
	}) {
		try {
			const result = await this.mizajDiagnosisResultRepo.getBySlug(args.slug);
			if (!result) {
				throw new NotFoundError("Diagnosis not found");
			}

			const formOwnerUserId = result.form.userId;
			const folder = `diagnosis/${formOwnerUserId}`;

			const screenshotFile = args.whatsappScreenshot?.name
				? args.whatsappScreenshot
				: null;
			const audioFile = args.audioFile?.name ? args.audioFile : null;

			let waScreenshotPath: string | null = null;
			let audioPath: string | null = null;

			if (screenshotFile) {
				const originalName = screenshotFile.name.replace(/\s+/g, "_");
				const uniqueKey = `${crypto
					.randomBytes(4)
					.toString("hex")}-${originalName}`;
				await this.storageServices.uploadFile({
					key: uniqueKey,
					body: screenshotFile,
					folder,
				});
				waScreenshotPath = `${folder}/${uniqueKey}`;
			}

			if (audioFile) {
				const originalName = audioFile.name.replace(/\s+/g, "_");
				const uniqueKey = `${crypto
					.randomBytes(4)
					.toString("hex")}-${originalName}`;
				await this.storageServices.uploadFile({
					key: uniqueKey,
					body: audioFile,
					folder,
				});
				audioPath = `${folder}/${uniqueKey}`;
			}

			const note = await this.mentorNoteRepo.create(result.id, {
				progressNumber: args.progressNumber ?? null,
				durationText: args.durationText ?? null,
				medicines: args.medicines ?? null,
				therapies: args.therapies ?? null,
				patientResponse: args.patientResponse ?? null,
				waScreenshotPath,
				audioPath,
			});

			return note;
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllMentorNotes(slug: string) {
		try {
			const result = await this.mizajDiagnosisResultRepo.getBySlug(slug);
			if (!result) {
				throw new NotFoundError("Diagnosis not found");
			}
			const notes = await this.mentorNoteRepo.getAllByDiagnosisResultId(
				result.id,
			);
			return notes;
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async updateMentorNote(args: {
		slug: string;
		mentorNoteId: string;
		progressNumber?: number;
		durationText?: string;
		medicines?: string;
		therapies?: string;
		patientResponse?: string;
		whatsappScreenshot?: File;
		audioFile?: File;
	}) {
		try {
			const result = await this.mizajDiagnosisResultRepo.getBySlug(args.slug);
			if (!result) {
				throw new NotFoundError("Diagnosis not found");
			}

			const existing = await this.mentorNoteRepo.getOne(args.mentorNoteId);
			if (!existing || existing.mizajDiagnosisResultId !== result.id) {
				throw new NotFoundError("Mentor note not found");
			}

			const formOwnerUserId = result.form.userId;
			const folder = `diagnosis/${formOwnerUserId}`;

			let newScreenshotPath: string | undefined;
			let newAudioPath: string | undefined;

			const screenshotFile = args.whatsappScreenshot?.name
				? args.whatsappScreenshot
				: undefined;
			const audioFile = args.audioFile?.name ? args.audioFile : undefined;

			if (screenshotFile) {
				const originalName = screenshotFile.name.replace(/\s+/g, "_");
				const uniqueKey = `${crypto
					.randomBytes(4)
					.toString("hex")}-${originalName}`;
				await this.storageServices.uploadFile({
					key: uniqueKey,
					body: screenshotFile,
					folder,
				});
				newScreenshotPath = `${folder}/${uniqueKey}`;

				const oldPath = existing.waScreenshotPath;
				if (oldPath) {
					const lastSlash = oldPath.lastIndexOf("/");
					if (lastSlash > 0) {
						const oldFolder = oldPath.substring(0, lastSlash);
						const oldKey = oldPath.substring(lastSlash + 1);
						try {
							await this.storageServices.deleteFile({
								folder: oldFolder,
								key: oldKey,
							});
						} catch (e) {
							console.error(
								"Failed to delete old mentor note screenshot:",
								{ mentorNoteId: args.mentorNoteId, oldPath },
								e,
							);
						}
					}
				}
			}

			if (audioFile) {
				const originalName = audioFile.name.replace(/\s+/g, "_");
				const uniqueKey = `${crypto
					.randomBytes(4)
					.toString("hex")}-${originalName}`;
				await this.storageServices.uploadFile({
					key: uniqueKey,
					body: audioFile,
					folder,
				});
				newAudioPath = `${folder}/${uniqueKey}`;

				const oldPath = existing.audioPath;
				if (oldPath) {
					const lastSlash = oldPath.lastIndexOf("/");
					if (lastSlash > 0) {
						const oldFolder = oldPath.substring(0, lastSlash);
						const oldKey = oldPath.substring(lastSlash + 1);
						try {
							await this.storageServices.deleteFile({
								folder: oldFolder,
								key: oldKey,
							});
						} catch (e) {
							console.error(
								"Failed to delete old mentor note audio:",
								{ mentorNoteId: args.mentorNoteId, oldPath },
								e,
							);
						}
					}
				}
			}

			const updateData: Partial<{
				progressNumber: number;
				durationText: string | null;
				medicines: string | null;
				therapies: string | null;
				patientResponse: string | null;
				waScreenshotPath: string | null;
				audioPath: string | null;
			}> = {};

			if (args.progressNumber !== undefined)
				updateData.progressNumber = args.progressNumber;
			if (args.durationText !== undefined)
				updateData.durationText = args.durationText ?? null;
			if (args.medicines !== undefined)
				updateData.medicines = args.medicines ?? null;
			if (args.therapies !== undefined)
				updateData.therapies = args.therapies ?? null;
			if (args.patientResponse !== undefined)
				updateData.patientResponse = args.patientResponse ?? null;
			if (newScreenshotPath !== undefined)
				updateData.waScreenshotPath = newScreenshotPath;
			if (newAudioPath !== undefined) updateData.audioPath = newAudioPath;

			const updated = await this.mentorNoteRepo.update(
				args.mentorNoteId,
				updateData,
			);
			return updated;
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}

	async deleteMentorNote(slug: string, mentorNoteId: string) {
		try {
			const result = await this.mizajDiagnosisResultRepo.getBySlug(slug);
			if (!result) {
				throw new NotFoundError("Diagnosis not found");
			}

			const note = await this.mentorNoteRepo.getOne(mentorNoteId);
			if (!note || note.mizajDiagnosisResultId !== result.id) {
				throw new NotFoundError("Mentor note not found");
			}

			if (note.waScreenshotPath) {
				const path = note.waScreenshotPath;
				const lastSlash = path.lastIndexOf("/");
				if (lastSlash > 0) {
					const folder = path.substring(0, lastSlash);
					const key = path.substring(lastSlash + 1);
					try {
						await this.storageServices.deleteFile({ folder, key });
					} catch (e) {
						console.error(
							"Failed to delete mentor note screenshot:",
							{ mentorNoteId, path },
							e,
						);
					}
				}
			}

			if (note.audioPath) {
				const path = note.audioPath;
				const lastSlash = path.lastIndexOf("/");
				if (lastSlash > 0) {
					const folder = path.substring(0, lastSlash);
					const key = path.substring(lastSlash + 1);
					try {
						await this.storageServices.deleteFile({ folder, key });
					} catch (e) {
						console.error(
							"Failed to delete mentor note audio:",
							{ mentorNoteId, path },
							e,
						);
					}
				}
			}

			await this.mentorNoteRepo.delete(mentorNoteId);
		} catch (error) {
			if (error instanceof DBError || error instanceof NotFoundError) {
				throw error;
			}
			throw error;
		}
	}
}
