import { Elysia, t } from "elysia";
import { mentorNoteServices } from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const mentorNoteRouter = new Elysia({
	prefix: "/diagnosis",
})
	.use(authMiddleware)

	.get(
		"/result/:slug/mentor-notes",
		async ({ params, set }) => {
			const notes = await mentorNoteServices.getAllMentorNotes(params.slug);
			set.status = 200;
			return {
				status: "success",
				message: "Mentor notes retrieved successfully",
				data: notes,
			};
		},
		{
			params: t.Object({
				slug: t.String({ minLength: 1, error: "slug is required" }),
			}),
		},
	)

	.post(
		"/result/:slug/mentor-notes",
		async ({ params, body, set }) => {
			const progressNumber = Number(body.progressNumber);
			const { durationText, medicines, therapies, patientResponse } = body;
			const whatsappScreenshot = body.whatsappScreenshot;
			const audioFile = body.audioFile;

			const note = await mentorNoteServices.createMentorNote({
				slug: params.slug,
				progressNumber,
				durationText,
				medicines,
				therapies,
				patientResponse,
				whatsappScreenshot,
				audioFile,
			});

			set.status = 201;
			return {
				status: "success",
				message: "Mentor note created successfully",
				data: note,
			};
		},
		{
			params: t.Object({
				slug: t.String({ minLength: 1, error: "slug is required" }),
			}),
			body: t.Object({
				progressNumber: t.Optional(t.String()),
				durationText: t.Optional(
					t.String({ minLength: 1, error: "durationText must be non-empty" }),
				),
				medicines: t.Optional(
					t.String({ minLength: 1, error: "medicines must be non-empty" }),
				),
				therapies: t.Optional(
					t.String({ minLength: 1, error: "therapies must be non-empty" }),
				),
				patientResponse: t.Optional(
					t.String({
						minLength: 1,
						error: "patientResponse must be non-empty",
					}),
				),
				whatsappScreenshot: t.Optional(
					t.File({
						format: "image/*",
						maxSize: 2 * 1024 * 1024,
						error: "Screenshot must be image and max 2MB",
					}),
				),
				audioFile: t.Optional(
					t.File({
						format: "audio/*",
						maxSize: 10 * 1024 * 1024,
						error: "Audio must be audio/* and max 10MB",
					}),
				),
			}),
		},
	)
	.patch(
		"/result/:slug/mentor-notes/:mentorNoteId",
		async ({ params, body, set }) => {
			const progressNumber = body.progressNumber
				? Number(body.progressNumber)
				: undefined;
			const { durationText, medicines, therapies, patientResponse } = body;
			const whatsappScreenshot = body.whatsappScreenshot;
			const audioFile = body.audioFile;

			const note = await mentorNoteServices.updateMentorNote({
				slug: params.slug,
				mentorNoteId: params.mentorNoteId,
				progressNumber,
				durationText,
				medicines,
				therapies,
				patientResponse,
				whatsappScreenshot,
				audioFile,
			});
			set.status = 200;
			return {
				status: "success",
				message: "Mentor note updated successfully",
				data: note,
			};
		},
		{
			params: t.Object({
				slug: t.String({ minLength: 1, error: "slug is required" }),
				mentorNoteId: t.String(),
			}),
			body: t.Object({
				progressNumber: t.Optional(t.String()),
				durationText: t.Optional(
					t.String({ minLength: 1, error: "durationText must be non-empty" }),
				),
				medicines: t.Optional(
					t.String({ minLength: 1, error: "medicines must be non-empty" }),
				),
				therapies: t.Optional(
					t.String({ minLength: 1, error: "therapies must be non-empty" }),
				),
				patientResponse: t.Optional(
					t.String({
						minLength: 1,
						error: "patientResponse must be non-empty",
					}),
				),
				whatsappScreenshot: t.Optional(
					t.File({
						format: "image/*",
						maxSize: 2 * 1024 * 1024,
						error: "Screenshot must be image and max 2MB",
					}),
				),
				audioFile: t.Optional(
					t.File({
						format: "audio/*",
						maxSize: 10 * 1024 * 1024,
						error: "Audio must be audio/* and max 10MB",
					}),
				),
			}),
		},
	)
	.delete(
		"/result/:slug/mentor-notes/:mentorNoteId",
		async ({ params, set }) => {
			await mentorNoteServices.deleteMentorNote(
				params.slug,
				params.mentorNoteId,
			);
			set.status = 200;
			return {
				status: "success",
				message: "Mentor note deleted successfully",
			};
		},
		{
			params: t.Object({
				slug: t.String({ minLength: 1, error: "slug is required" }),
				mentorNoteId: t.String({ minLength: 1 }),
			}),
		},
	);
