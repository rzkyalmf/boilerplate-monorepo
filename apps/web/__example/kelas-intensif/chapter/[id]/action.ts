"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import type { BaseResponse } from "@/types/api/responses";

export async function updateChapter(formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		return {
			status: "error",
			message: "Token tidak ditemukan",
		};
	}

	const chapterId = formData.get("chapterId") as string;
	const title = formData.get("title") as string;
	const index = Number(formData.get("index"));

	try {
		const res = await fetch(`${process.env.API_URL}/chapter/${chapterId}`, {
			method: "PATCH",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				title,
				index,
			}),
		});

		const result = (await res.json()) as BaseResponse;

		if (result.status !== "success") {
			console.error(result);
			return result;
		}

		revalidatePath("/");

		return {
			status: "success",
			message: "Chapter berhasil diperbarui",
		};
	} catch (error) {
		console.error("Update error:", error);
		return {
			status: "error",
			message: "Gagal terhubung ke server.",
		};
	}
}

export async function createChapter(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const premiumClassId = formData.get("premiumClassId") as string;

	try {
		const res = await fetch(`${process.env.API_URL}/chapter`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				premiumClassId,
			}),
		});

		const result = (await res.json()) as BaseResponse;

		if (result.status !== "success") {
			console.error(result);
			return result;
		}

		revalidatePath("/");

		return {
			status: "success",
			message: "Chapter berhasil dibuat",
		};
	} catch (error) {
		console.error("Update error:", error);
	}
}

export async function deleteChapter(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const id = formData.get("chapterId") as string;

	try {
		const res = await fetch(`${process.env.API_URL}/chapter/${id}`, {
			method: "DELETE",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
		});

		const result = (await res.json()) as BaseResponse;

		if (result.status !== "success") {
			console.error(result);
			return result;
		}

		revalidatePath("/");

		return {
			status: "success",
			message: "Chapter berhasil dihapus",
		};
	} catch (error) {
		console.error("Update error:", error);
	}
}
