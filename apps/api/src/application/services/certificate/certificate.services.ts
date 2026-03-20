import "reflect-metadata";

import fs from "node:fs/promises";
import path from "node:path";
import { inject, injectable } from "inversify";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import type {
	ExamSubmission,
	RequestStatus,
} from "../../../../generated/prisma/client.js";
import {
	AutorizationError,
	DBError,
	NotFoundError,
	ValidationError,
} from "../../../infrastructure/entity/errors.js";
import { TYPES } from "../../../infrastructure/entity/injection-tokens.js";
import type { ICertificate } from "../../../infrastructure/entity/interfaces/certificate/certificate.interface.js";
import type { IExamSubmission } from "../../../infrastructure/entity/interfaces/course/exam-submission.interface.js";
import type { IPremiumClassAccess } from "../../../infrastructure/entity/interfaces/course/premium-class.interface.js";
import type { CertificateCourse } from "../../../infrastructure/entity/types/certificate/certificate.type.js";
import {
	CertificateDTO,
	type CertificateExamSummary,
} from "../../dtos/certificate/certificate.dto.js";

@injectable()
export class CertificateServices {
	constructor(
		@inject(TYPES.certificateRepo) private certificateRepo: ICertificate,
		@inject(TYPES.premiumClassAccessRepo)
		private premiumClassAccessRepo: IPremiumClassAccess,
		@inject(TYPES.examSubmissionRepo)
		private examSubmissionRepo: IExamSubmission,
	) {}

	private buildExamSummary(
		course: CertificateCourse | null,
		submissions: ExamSubmission[],
	): CertificateExamSummary {
		const exams =
			course?.chapter
				.map((chapter) => chapter.exams)
				.filter(
					(exam): exam is { id: string; isLocked: boolean } =>
						exam !== null && exam !== undefined,
				) ?? [];
		const examIds = exams.map((exam) => exam.id);
		const totalExams = examIds.length;
		const submissionsForCourse = submissions.filter((submission) =>
			examIds.includes(submission.examId),
		);
		const completedExams = submissionsForCourse.length;
		const averageScore =
			completedExams > 0
				? Math.round(
						submissionsForCourse.reduce(
							(total, submission) => total + submission.score,
							0,
						) / completedExams,
					)
				: 0;
		const isLocked = exams.some((exam) => exam.isLocked);

		return {
			totalExams,
			completedExams,
			averageScore,
			isLocked,
		};
	}

	private wrapText(text: string, maxChars: number): string[] {
		const words = text.split(" ");
		const lines: string[] = [];
		let currentLine = "";

		for (const word of words) {
			if (currentLine.length + word.length + 1 <= maxChars) {
				currentLine += (currentLine ? " " : "") + word;
			} else {
				lines.push(currentLine);
				currentLine = word;
			}
		}

		if (currentLine) {
			lines.push(currentLine);
		}

		return lines;
	}

	private truncateName(name: string, maxWords = 2) {
		const parts = name.trim().split(/\s+/).filter(Boolean);
		return parts.slice(0, maxWords).join(" ");
	}

	private async generateCertificatePdf(args: {
		userName: string;
		courseTitle: string;
	}) {
		const templateCandidates = [
			path.resolve(process.cwd(), "public/CertificateTemplate.pdf"),
		];
		let templateBytes: Buffer | null = null;
		for (const candidate of templateCandidates) {
			try {
				templateBytes = await fs.readFile(candidate);
				break;
			} catch {
				templateBytes = null;
			}
		}

		const pdfDoc = templateBytes
			? await PDFDocument.load(templateBytes)
			: await PDFDocument.create();
		const page = pdfDoc.getPages()[0] ?? pdfDoc.addPage([842, 595]);
		const { width, height } = page.getSize();

		const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
		const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);

		const yOffset = 10;
		const name = this.truncateName(args.userName, 2).toUpperCase();
		const nameWidth = helveticaBold.widthOfTextAtSize(name, 24);
		page.drawText(name, {
			x: (width - nameWidth) / 2,
			y: height / 2 + 50 + yOffset,
			size: 24,
			font: helveticaBold,
			color: rgb(0, 0, 0),
		});

		const courseName = args.courseTitle ?? "";
		const wrappedCourseLines = this.wrapText(courseName, 45);
		const lineHeight = 20;
		const courseFontSize = 16;

		wrappedCourseLines.forEach((line, index) => {
			const courseTextWidth = helveticaBold.widthOfTextAtSize(
				line,
				courseFontSize,
			);
			page.drawText(line, {
				x: (width - courseTextWidth) / 2,
				y: height / 2 - index * lineHeight + yOffset,
				size: courseFontSize,
				font: helveticaBold,
				color: rgb(0, 0, 0),
			});
		});

		const assessmentText = "Mumtaz Murta'fi";
		const startY = height / 2 - 88;
		const lineSpacing = 20;
		const xPosition = width / 2 + 48;

		page.drawText(assessmentText, {
			x: xPosition,
			y: startY + yOffset,
			size: 12,
			font: helvetica,
			color: rgb(0, 0, 0),
		});

		page.drawText(assessmentText, {
			x: xPosition,
			y: startY - lineSpacing + yOffset,
			size: 12,
			font: helvetica,
			color: rgb(0, 0, 0),
		});

		page.drawText(assessmentText, {
			x: xPosition,
			y: startY - lineSpacing * 2 + yOffset,
			size: 12,
			font: helvetica,
			color: rgb(0, 0, 0),
		});

		const bytes = await pdfDoc.save();
		return Buffer.from(bytes);
	}

	async getAllForAdmin(role: string, status?: RequestStatus, email?: string) {
		try {
			if (role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const certificates = await this.certificateRepo.getAll(
				status || email ? { status, email } : undefined,
			);
			const submissionsCache = new Map<string, ExamSubmission[]>();
			const results: ReturnType<CertificateDTO["forAdminList"]>[] = [];

			for (const certificate of certificates) {
				let submissions = submissionsCache.get(certificate.userId);
				if (!submissions) {
					submissions = await this.examSubmissionRepo.getAllByUserId(
						certificate.userId,
					);
					submissionsCache.set(certificate.userId, submissions);
				}

				const summary = this.buildExamSummary(certificate.course, submissions);
				results.push(new CertificateDTO(certificate, summary).forAdminList());
			}

			return results;
		} catch (error) {
			if (error instanceof AutorizationError || error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async getAllForUser(userId: string) {
		try {
			const accessList =
				await this.premiumClassAccessRepo.getAllWithUserId(userId);
			const classMap = new Map<string, CertificateCourse>();

			for (const access of accessList) {
				const premiumClass = access.batchPremiumClass?.premiumClass;
				if (premiumClass) {
					classMap.set(premiumClass.id, {
						id: premiumClass.id,
						title: premiumClass.title,
						slug: premiumClass.slug,
						level: premiumClass.level,
						chapter: premiumClass.chapter.map((chapter) => ({
							exams: chapter.exams
								? {
										id: chapter.exams.id,
										isLocked: chapter.exams.isLocked,
									}
								: null,
						})),
					});
				}
			}

			const certificates = await this.certificateRepo.getByUserId(userId);
			const submissions = await this.examSubmissionRepo.getAllByUserId(userId);

			return certificates.map((certificate) =>
				new CertificateDTO(
					certificate,
					this.buildExamSummary(certificate.course, submissions),
				).forUserList(),
			);
		} catch (error) {
			if (error instanceof DBError) {
				throw error;
			}
			throw error;
		}
	}

	async requestCertificate(args: { userId: string; courseId: string }) {
		try {
			const accessList = await this.premiumClassAccessRepo.getAllWithUserId(
				args.userId,
			);
			const hasAccess = accessList.some(
				(access) =>
					access.batchPremiumClass?.premiumClass?.id === args.courseId,
			);

			if (!hasAccess) {
				throw new AutorizationError("You do not have access to this course");
			}

			const existing = await this.certificateRepo.findByUserAndCourse(
				args.userId,
				args.courseId,
			);

			if (!existing) {
				return await this.certificateRepo.create({
					userId: args.userId,
					courseId: args.courseId,
					status: "UNDER_REVIEW",
				});
			}

			if (existing.status === "UNDER_REVIEW") {
				throw new ValidationError("Request already under review");
			}

			if (existing.status === "APPROVED") {
				throw new ValidationError("Certificate already approved");
			}

			return await this.certificateRepo.update(existing.id, {
				status: "UNDER_REVIEW",
			});
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof ValidationError ||
				error instanceof AutorizationError
			) {
				throw error;
			}
			throw error;
		}
	}

	async updateStatus(args: {
		id: string;
		role: string;
		status: RequestStatus;
	}) {
		try {
			if (args.role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			await this.certificateRepo.update(args.id, {
				status: args.status,
			});

			const updated = await this.certificateRepo.getOne(args.id);
			return new CertificateDTO(updated).forAdminList();
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof AutorizationError
			) {
				throw error;
			}
			throw error;
		}
	}

	async downloadCertificate(args: {
		id: string;
		userId: string;
		role: string;
	}) {
		try {
			const certificate = await this.certificateRepo.getOne(args.id);

			if (args.role !== "ADMIN" && certificate.userId !== args.userId) {
				throw new AutorizationError("Access denied");
			}

			if (certificate.status !== "APPROVED") {
				throw new ValidationError("Certificate is not approved");
			}

			const baseTitle = certificate.course?.title ?? "Kelas";
			const courseTitle = certificate.course?.level
				? `${baseTitle} ${certificate.course.level}`
				: baseTitle;
			const pdfBuffer = await this.generateCertificatePdf({
				userName: certificate.user.name,
				courseTitle,
			});

			return {
				filename: `${certificate.user.name.replace(/\s+/g, "_")}_certificate.pdf`,
				contentType: "application/pdf",
				data: pdfBuffer.toString("base64"),
			};
		} catch (error) {
			if (
				error instanceof DBError ||
				error instanceof NotFoundError ||
				error instanceof AutorizationError ||
				error instanceof ValidationError
			) {
				throw error;
			}
			throw error;
		}
	}
}
