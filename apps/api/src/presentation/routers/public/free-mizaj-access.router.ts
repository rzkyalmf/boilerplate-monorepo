import { Elysia, t } from "elysia";
import {
	diagnosisServices,
	freeMizajAccessServices,
} from "../../../application/instance.js";
import type { Answer } from "../../../infrastructure/entity/types/diagnosis/diagnosis-answer.type.js";

export const freeDiagnosisAccessPublicRouter = new Elysia({
	prefix: "/free-diagnosis",
})
	// Verify free diagnosis code (POST /api/v1/free-diagnosis/verify)
	.post(
		"/verify",
		async ({ set, body, cookie: { diagnosisToken }, request }) => {
			const { code } = body;
			const origin = request.headers.get("origin");
			const isLocalhost =
				origin?.includes("localhost") || origin?.includes("127.0.0.1");

			const result = await freeMizajAccessServices.verifyCode(code);

			diagnosisToken.set({
				value: result,
				httpOnly: true,
				path: "/",
				...(process.env.NODE_ENV === "production" && !isLocalhost
					? { domain: ".ithbi.com" }
					: {}),
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
				maxAge: 1 * 60 * 60, // 1 hour
			});

			set.status = 200;
			return {
				status: "success",
				message: "Kode valid",
				data: result,
			};
		},
		{
			body: t.Object({
				code: t.String({
					minLength: 1,
					error: "Code is required",
				}),
			}),
			cookie: t.Cookie({
				diagnosisToken: t.Optional(t.String()),
			}),
		},
	)

	.get(
		"/me",
		async ({ set, cookie: { diagnosisToken } }) => {
			const value = diagnosisToken.value;

			if (!value) {
				set.status = 401;
				throw new Error("Sesi tidak valid");
			}

			await freeMizajAccessServices.verifyAccessToken(value);

			set.status = 200;
			return {
				status: "success",
				message: "Sesi valid",
				data: {
					code: value,
				},
			};
		},
		{
			cookie: t.Cookie({
				diagnosisToken: t.Optional(t.String()),
			}),
		},
	)
	.post(
		"/logout",
		async ({ set, cookie: { diagnosisToken }, request }) => {
			const origin = request.headers.get("origin");
			const isLocalhost =
				origin?.includes("localhost") || origin?.includes("127.0.0.1");

			// @ts-expect-error - suppress linter error for remove with options
			diagnosisToken.remove({
				path: "/",
				...(process.env.NODE_ENV === "production" && !isLocalhost
					? { domain: ".ithbi.com" }
					: {}),
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
			});

			set.status = 200;
			return {
				status: "success",
				message: "Logout berhasil",
			};
		},
		{
			cookie: t.Cookie({
				diagnosisToken: t.Optional(t.String()),
			}),
		},
	)

	.post(
		"/diagnosis-question/submit",
		async ({ body, set }) => {
			const method = body.method;

			const parsedAnswers = JSON.parse(body.answers);
			const parsedFormData = JSON.parse(body.formData);
			const parsedDiseases = JSON.parse(body.diseases);

			// Hanya mendukung SOAL
			if (method !== "SOAL") {
				set.status = 400;
				return {
					status: "error",
					message: "Metode diagnosis tidak didukung",
				};
			}

			// Prepare common request data
			const requestData = {
				method: body.method,
				token: body.token,

				formData: {
					...parsedFormData,
					age: Number(parsedFormData.age),
					childrenCount: parsedFormData.childrenCount
						? Number(parsedFormData.childrenCount)
						: null,
				},

				diseaseIds: parsedDiseases,

				answers: parsedAnswers.map((a: Answer) => ({
					questionId: a.questionId,
					choiceId: a.choiceId,
					choiceText: a.choiceText ?? null,
				})),

				tonguePhoto: body.tonguePhoto,
				attachments: body.attachments,
			};

			const diagnosisSlug =
				await diagnosisServices.submitDiagnosis(requestData);

			set.status = 201;
			return {
				status: "success",
				message: "Diagnosis submitted successfully",
				data: {
					slug: diagnosisSlug,
				},
			};
		},
		{
			body: t.Object({
				method: t.String({
					minLength: 1,
					error: "Method is required",
				}),

				token: t.String({
					minLength: 1,
					error: "Token is required",
				}),

				formData: t.String({
					minLength: 1,
					error: "Form data is required",
				}),

				answers: t.String({
					minLength: 1,
					error: "Answers are required",
				}),

				diseases: t.String({
					minLength: 1,
					error: "Diseases are required",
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

//   .post(
//     "/tensi/submit",
//     async ({ body, set }) => {
//       const result = await tensiServices.submitTensiMeasurement({
//         formData: {
//           name: body.formData.name,
//           age: Number.parseInt(body.formData.age),
//           gender: body.formData.gender as GenderCategory,
//           whatsapp: body.formData.whatsapp,
//           complaint: body.formData.complaint,
//           mentor: "null",
//           userId: "",
//         },
//         sistolik: body.sistolik ?? null,
//         diastolik: body.diastolik ?? null,
//         heartRate: body.heartRate ?? null,
//         oxygenSaturation: body.oxygenSaturation ?? null,
//         freeMizajToken: body.freeMizajToken ?? null,
//       });

//       set.status = 201;
//       return {
//         status: "success",
//         message: "Tensi measurement submitted successfully",
//         data: {
//           slug: result,
//         },
//       };
//     },
//     {
//       body: t.Object({
//         sistolik: t.Optional(t.Number()),
//         diastolik: t.Optional(t.Number()),
//         heartRate: t.Optional(t.Number()),
//         oxygenSaturation: t.Optional(t.Number()),
//         freeMizajToken: t.Optional(t.String()),
//         method: t.String(),
//         formData: t.Object({
//           name: t.String(),
//           age: t.String(),
//           gender: t.String(),
//           whatsapp: t.String(),
//           complaint: t.String(),
//         }),
//       }),
//     }
//   );
