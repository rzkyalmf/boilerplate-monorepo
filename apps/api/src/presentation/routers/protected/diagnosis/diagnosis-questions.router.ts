import { Elysia, t } from "elysia";
import { diagnosisServices } from "../../../../application/instance.js";
import type { UpdateDiagnosisForm } from "../../../../infrastructure/entity/types/diagnosis/diagnosis-form.type.js";
import type { UpdateMizajDiagnosisResult } from "../../../../infrastructure/entity/types/diagnosis/mizaj-diagnosis-result.type.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const diagnosisQuestionRouter = new Elysia({
	prefix: "/diagnosis-question",
})
	.use(authMiddleware)

	.patch(
		"/:slug",
		async ({ params, body, set }) => {
			const { slug } = params;

			const parsedFormData = JSON.parse(body.dataForm);
			const parsedResultData = JSON.parse(body.dataResult);
			const parsedDiseases = JSON.parse(body.diseases);

			const dataForm = parsedFormData as UpdateDiagnosisForm;
			const dataResult = parsedResultData as UpdateMizajDiagnosisResult;
			const diseaseIds = parsedDiseases as string[];

			const tonguePhoto = body.tonguePhoto;
			const attachments = body.attachments;

			await diagnosisServices.updateDiagnosisForm(
				slug,
				dataForm,
				dataResult,
				diseaseIds,
				tonguePhoto,
				attachments,
			);

			set.status = 200;
			return {
				status: "success",
				message: "Diagnosis form updated successfully",
			};
		},
		{
			body: t.Object({
				dataForm: t.String({
					minLength: 1,
					error: "Form data is required",
				}),

				diseases: t.String({
					minLength: 1,
					error: "Diseases are required",
				}),

				dataResult: t.String({
					minLength: 1,
					error: "Result data is required",
				}),

				tonguePhoto: t.Optional(
					t.File({
						format: "image/*",
						maxSize: 2 * 1024 * 1024, // 2MB
						error: "Tongue photo must be an image and max 2MB",
					}),
				),

				attachments: t.Optional(
					t.Union([
						t.File({
							format: "image/* | application/pdf",
							maxSize: 2 * 1024 * 1024,
							error: "Attachment must be image/pdf and max 2MB",
						}),

						t.Array(
							t.File({
								format: "image/* | application/pdf",
								maxSize: 2 * 1024 * 1024, // max size per file
								error: "Each file must be image/pdf and max 2MB",
							}),
							{
								maxItems: 3, // 👈 batas maksimal file
								error: "Maximum 3 files allowed",
							},
						),
					]),
				),
			}),
		},
	);
