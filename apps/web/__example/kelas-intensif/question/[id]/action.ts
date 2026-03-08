"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import type { BaseResponse } from "@/types/api/responses";

export async function createQuestion(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const examId = formData.get("examId") as string;

	try {
		const res = await fetch(`${process.env.API_URL}/question`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				examId,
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
			message: "Question berhasil dibuat",
		};
	} catch (error) {
		console.error("Update error:", error);
	}
}

export async function updateQuestion(formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		return {
			status: "error",
			message: "Token tidak ditemukan",
		};
	}

	const questionId = formData.get("questionId") as string;
	const text = formData.get("text") as string;

	// Ambil choices (harus 4)
	const choices = Array.from({ length: 4 }).map((_, i) => {
		return {
			id: formData.get(`choice-${i.toString()}-id`) as string,
			text: formData.get(`choice-${i.toString()}-text`) as string,
			isCorrect: formData.get(`choice-${i.toString()}-isCorrect`) === "on",
		};
	});

	try {
		const res = await fetch(`${process.env.API_URL}/question/${questionId}`, {
			method: "PATCH",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({ text, choices }),
		});

		const result = (await res.json()) as BaseResponse;

		if (result.status !== "success") {
			return result;
		}

		revalidatePath("/");

		return {
			status: "success",
			message: "Question berhasil diperbarui",
		};
	} catch (error) {
		console.error("Update error:", error);
		return {
			status: "error",
			message: "Gagal terhubung ke server.",
		};
	}
}

export async function deleteQuestion(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const id = formData.get("questionId") as string;

	try {
		const res = await fetch(`${process.env.API_URL}/question/${id}`, {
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
			message: "Question berhasil dihapus",
		};
	} catch (error) {
		console.error("Update error:", error);
	}
}
