import { Elysia, t } from "elysia";
import {
	diagnosisServices,
	storageServices,
} from "../../../../application/instance.js";
import {
	AutorizationError,
	ValidationError,
} from "../../../../infrastructure/entity/errors.js";
import { authMiddleware } from "../../../middleware/autorization.js";

// Protected router for file operations
export const fileRouter = new Elysia({ prefix: "/file" })
	.use(authMiddleware)

	.delete(
		"/",
		async ({ body, query, set, userId, Role }) => {
			// Ambil path dari body atau query
			const rawPath =
				typeof body?.path === "string" && body.path.trim()
					? body.path
					: typeof query?.path === "string" && query.path.trim()
						? (query.path as string)
						: "";

			if (!rawPath) throw new ValidationError("Path is required");

			// Normalisasi dan blok traversal
			const normalized = rawPath.replace(/\\/g, "/").replace(/^\/+/, "");
			if (normalized.includes(".."))
				throw new AutorizationError("Invalid path");

			const parts = normalized.split("/").filter(Boolean);
			if (parts.length < 3) throw new ValidationError("Invalid path format");

			const prefix = parts[0];
			const key = parts[parts.length - 1];
			const folder = parts.slice(0, -1).join("/");

			// Otorisasi sederhana berdasarkan prefix
			if (prefix === "diagnosis") {
				const targetUserId = parts[1];
				if (Role !== "ADMIN" && userId !== targetUserId) {
					throw new AutorizationError(
						"You are not allowed to delete this file",
					);
				}
			} else if (prefix === "lessons") {
				if (Role !== "ADMIN")
					throw new AutorizationError("Admin access required");
			} else {
				throw new AutorizationError("Unsupported path prefix");
			}

			await storageServices.deleteFile({ folder, key });

			const cleaned = await diagnosisServices.removeFilePathReferencesByUser(
				prefix === "diagnosis" ? parts[1] : userId,
				normalized,
			);

			set.status = 200;
			return {
				status: "success",
				message: "File deleted successfully",
				data: { path: normalized, cleaned },
			};
		},
		{
			body: t.Object(
				{
					path: t.Optional(t.String({ minLength: 1 })),
				},
				{ additionalProperties: false },
			),
			query: t.Object({
				path: t.Optional(t.String()),
			}),
		},
	);
