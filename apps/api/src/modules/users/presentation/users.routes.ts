import { Elysia } from "elysia";
import { UsersService } from "../application/services/users.service.js";
import { UsersRepository } from "../infrastructure/repositories/users.repository.js";
import type {
	CreateUsersInput,
	UpdateUsersInput,
} from "../infrastructure/types/users.types.js";

const usersService = new UsersService(new UsersRepository());

export const usersRoutes = new Elysia({ prefix: "/users" })
	.get("/", async ({ query, set }) => {
		const search =
			typeof query.search === "string" && query.search.trim()
				? query.search.trim()
				: undefined;
		const limit =
			typeof query.limit === "string"
				? Number.parseInt(query.limit, 10)
				: undefined;
		const offset =
			typeof query.offset === "string"
				? Number.parseInt(query.offset, 10)
				: undefined;

		const data = await usersService.getAll({
			search,
			limit: Number.isNaN(limit) ? undefined : limit,
			offset: Number.isNaN(offset) ? undefined : offset,
		});
		set.status = 200;
		return {
			status: "success",
			message: "Template module users (prisma) siap dipakai",
			data,
		};
	})
	.get("/:id", async ({ params, set }) => {
		const data = await usersService.getOne(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Berhasil mengambil detail data users",
			data,
		};
	})
	.post("/", async ({ body, set }) => {
		if (!body || typeof body !== "object") {
			set.status = 400;
			return {
				status: "error",
				message: "Payload tidak valid",
			};
		}

		const data = await usersService.create(body as CreateUsersInput);
		set.status = 201;
		return {
			status: "success",
			message: "Berhasil menambah data users",
			data,
		};
	})
	.patch("/:id", async ({ params, body, set }) => {
		if (!body || typeof body !== "object" || Object.keys(body).length === 0) {
			set.status = 400;
			return {
				status: "error",
				message: "Tidak ada field yang diupdate",
			};
		}

		const data = await usersService.update(params.id, body as UpdateUsersInput);
		set.status = 200;
		return {
			status: "success",
			message: "Berhasil mengubah data users",
			data,
		};
	})
	.delete("/:id", async ({ params, set }) => {
		await usersService.delete(params.id);
		set.status = 200;
		return {
			status: "success",
			message: "Berhasil menghapus data users",
		};
	});
