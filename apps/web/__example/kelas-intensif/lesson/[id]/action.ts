"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import type { BaseResponse } from "@/types/api/responses";

export async function updateLesson(formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		return {
			status: "error",
			message: "Token tidak ditemukan",
		};
	}

	const lessonId = formData.get("lessonId") as string;
	const title = formData.get("title") as string;
	const videoUrl = formData.get("videoUrl") as string;
	const time = Number(formData.get("time"));
	const index = Number(formData.get("index"));
	const filePdf = formData.get("filePdf") as File | null;

	const data = new FormData();
	data.append("lessonId", lessonId);
	data.append("title", title);
	data.append("videoUrl", videoUrl);
	data.append("time", time.toString());
	data.append("index", index.toString());
	if (filePdf) data.append("filePdf", filePdf);

	try {
		const res = await fetch(`${process.env.API_URL}/lesson/${lessonId}`, {
			method: "PATCH",
			headers: {
				Authorization: `Bearer ${token}`,
			},
			body: data,
		});

		const result = (await res.json()) as BaseResponse;

		if (result.status !== "success") {
			console.error(result);
			return result;
		}

		revalidatePath("/");

		return {
			status: "success",
			message: "Pelajaran berhasil diperbarui",
		};
	} catch (error) {
		console.error("Update error:", error);
		return {
			status: "error",
			message: "Gagal terhubung ke server.",
		};
	}
}

export async function createLesson(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const chapterId = formData.get("chapterId") as string;

	try {
		const res = await fetch(`${process.env.API_URL}/lesson`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				chapterId,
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
			message: "Lesson berhasil dibuat",
		};
	} catch (error) {
		console.error("Update error:", error);
	}
}

export async function deleteLesson(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const id = formData.get("lessonId") as string;

	try {
		const res = await fetch(`${process.env.API_URL}/lesson/${id}`, {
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
			message: "Lesson berhasil dihapus",
		};
	} catch (error) {
		console.error("Update error:", error);
	}
}
