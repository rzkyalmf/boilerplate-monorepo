import { Elysia, t } from "elysia";
import {
	diagnosisAggregateServices,
	diagnosisServices,
} from "../../../../application/instance.js";
import { authMiddleware } from "../../../middleware/autorization.js";

export const diagnosisRouter = new Elysia({
	prefix: "/diagnosis",
})
	.use(authMiddleware)

	// Route untuk mendapatkan semua hasil diagnosis (paginated)
	.get(
		"/result",
		async ({ query, set, Role }) => {
			const {
				limit: rawLimit,
				page: rawPage,
				offset: rawOffset,
				search,
				mentorEmail,
			} = query as {
				limit?: string;
				page?: string;
				offset?: string;
				search?: string;
				mentorEmail?: string;
			};

			if (Role !== "ADMIN") {
				set.status = 403;
				return {
					status: "error",
					message: "Access denied. Only admins can view all diagnosis results.",
				};
			}

			const limit = rawLimit
				? Math.min(100, Math.max(1, Number.parseInt(rawLimit, 10) || 10))
				: 10;
			let page = rawPage ? Math.max(1, Number.parseInt(rawPage, 10) || 1) : 1;

			if (rawOffset) {
				const offset = Math.max(0, Number.parseInt(rawOffset, 10) || 0);
				page = Math.floor(offset / limit) + 1;
			}

			const results = await diagnosisServices.getAllDiagnosisResultsPaginated(
				page,
				limit,
				search,
				mentorEmail,
			);

			set.status = 200;
			return {
				status: "success",
				message: "Diagnosis results retrieved successfully",
				data: results,
			};
		},
		{
			query: t.Object({
				limit: t.Optional(t.String()),
				page: t.Optional(t.String()),
				offset: t.Optional(t.String()),
				search: t.Optional(t.String()),
				mentorEmail: t.Optional(t.String()),
			}),
		},
	)

	// Route untuk mendapatkan hasil diagnosis berdasarkan slug
	.get("/result/:slug", async ({ params, set, Role, userId }) => {
		const result = await diagnosisServices.getDiagnosisBySlug(params.slug);

		if (Role !== "ADMIN" && userId !== result.mentorId) {
			set.status = 403;
			return {
				status: "error",
				message:
					"Access denied. Only users can view their own diagnosis results.",
			};
		}
		set.status = 200;
		return {
			status: "success",
			message: "Diagnosis result retrieved successfully",
			data: result,
		};
	})

	.get(
		"/top-users",
		async ({ query, set }) => {
			const { limit } = query as { limit?: string };
			const safeLimit = limit ? Number.parseInt(limit, 10) : 5;
			const data = await diagnosisServices.getTopUsersByPatientCount(safeLimit);

			set.status = 200;
			return {
				status: "success",
				message: "Top users retrieved successfully",
				data,
			};
		},
		{
			query: t.Object({
				limit: t.Optional(t.String()),
			}),
		},
	)

	.get(
		"/result/me",
		async ({ userId, query, set }) => {
			const {
				limit: rawLimit,
				page: rawPage,
				offset: rawOffset,
				method,
				search,
			} = query as {
				limit?: string;
				page?: string;
				offset?: string;
				method?: string;
				search?: string;
			};

			const limit = rawLimit
				? Math.min(100, Math.max(1, Number.parseInt(rawLimit, 10) || 10))
				: 10;
			let page = rawPage ? Math.max(1, Number.parseInt(rawPage, 10) || 1) : 1;

			// Jika offset diberikan, konversi ke page berdasarkan limit
			if (rawOffset) {
				const offset = Math.max(0, Number.parseInt(rawOffset, 10) || 0);
				page = Math.floor(offset / limit) + 1;
			}

			const data =
				await diagnosisAggregateServices.getAllDiagnosesByUserIdPaginated(
					userId,
					page,
					limit,
					method,
					search,
				);

			set.status = 200;
			return {
				status: "success",
				message: "All diagnosis results retrieved successfully",
				data,
			};
		},
		{
			query: t.Object({
				limit: t.Optional(t.String()),
				page: t.Optional(t.String()),
				offset: t.Optional(t.String()),
				method: t.Optional(t.String()),
				search: t.Optional(t.String()),
			}),
		},
	)

	// Assign formulas to diagnosis result by formId
	.post(
		"/result/formulas",
		async ({ body, set }) => {
			const { slug, formulaId } = body;

			await diagnosisServices.assignDiseaseFormulasByFormId(slug, formulaId);

			set.status = 200;
			return {
				status: "success",
				message: "Formulas assigned to diagnosis result",
			};
		},
		{
			body: t.Object({
				slug: t.String({ minLength: 1, error: "slug is required" }),
				formulaId: t.String({ minLength: 1, error: "formulaId is required" }),
			}),
		},
	);
