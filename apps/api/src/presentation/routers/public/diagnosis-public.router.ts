import { Elysia } from "elysia";
import {
	diagnosisQuestionServices,
	diagnosisServices,
	diseaseServices, // Added service for diseases
	tensiServices,
} from "../../../application/instance.js";

export const diagnosisPublicRouter = new Elysia({
	prefix: "/diagnosis",
})
	.get("/", async ({ set }) => {
		const question = await diagnosisQuestionServices.getAll();
		set.status = 200;

		return {
			status: "success",
			message: "Success get all diagnosis question",
			data: question,
		};
	})

	// Public route: get diagnosis result by slug (no auth required)
	.get("/result/:slug", async ({ params, set }) => {
		const result = await diagnosisServices.getDiagnosisBySlug(params.slug);

		set.status = 200;
		return {
			status: "success",
			message: "Hasil diagnosis berhasil diambil",
			data: result,
		};
	})

	// Public route: get all diseases (new endpoint)
	.get("/diseases", async ({ set }) => {
		const diseases = await diseaseServices.getAllDiseases();
		set.status = 200;

		return {
			status: "success",
			message: "Success get all diseases",
			data: diseases,
		};
	})

	.get("/tensi/result/:slug", async ({ params, set }) => {
		const result = await tensiServices.getTensiResultBySlug(params.slug);

		if (!result) {
			set.status = 404;
			return {
				status: "error",
				message: "Tensi result not found",
			};
		}

		set.status = 200;
		return {
			status: "success",
			message: "Tensi result retrieved successfully",
			data: result,
		};
	});
