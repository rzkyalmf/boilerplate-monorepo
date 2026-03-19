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

		const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
		const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

		const titleText = "Sertifikat Kelulusan";
		const titleSize = 28;
		const titleWidth = fontBold.widthOfTextAtSize(titleText, titleSize);
		page.drawText(titleText, {
			x: (width - titleWidth) / 2,
			y: height - 120,
			size: titleSize,
			font: fontBold,
			color: rgb(0, 0, 0),
		});

		const name = args.userName.trim().toUpperCase();
		const nameSize = 24;
		const nameWidth = fontBold.widthOfTextAtSize(name, nameSize);
		page.drawText(name, {
			x: (width - nameWidth) / 2,
			y: height / 2 + 40,
			size: nameSize,
			font: fontBold,
			color: rgb(0, 0, 0),
		});

		const courseText = `Telah menyelesaikan kelas: ${args.courseTitle}`;
		const courseSize = 14;
		const courseWidth = fontRegular.widthOfTextAtSize(courseText, courseSize);
		page.drawText(courseText, {
			x: (width - courseWidth) / 2,
			y: height / 2,
			size: courseSize,
			font: fontRegular,
			color: rgb(0, 0, 0),
		});

		const dateText = new Date().toLocaleDateString("id-ID", {
			day: "numeric",
			month: "long",
			year: "numeric",
		});
		const dateSize = 12;
		const dateWidth = fontRegular.widthOfTextAtSize(dateText, dateSize);
		page.drawText(dateText, {
			x: (width - dateWidth) / 2,
			y: height / 2 - 30,
			size: dateSize,
			font: fontRegular,
			color: rgb(0, 0, 0),
		});

		const bytes = await pdfDoc.save();
		return Buffer.from(bytes);
	}

	async getAllForAdmin(role: string) {
		try {
			if (role !== "ADMIN") {
				throw new AutorizationError("Admin access required");
			}

			const certificates = await this.certificateRepo.getAll();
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

			for (const [courseId] of classMap) {
				const existing = await this.certificateRepo.findByUserAndCourse(
					userId,
					courseId,
				);
				if (!existing) {
					await this.certificateRepo.create({
						userId,
						courseId,
						status: "NO_REQUEST",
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

			const courseTitle = certificate.course?.title ?? "Kelas";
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
