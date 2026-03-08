"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import type { BaseResponse } from "@/types/api/responses";

interface ExamAnswer {
	questionId: string;
	choiceId: string;
}

export async function submitExam(examId: string, answers: ExamAnswer[]) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		return {
			status: "error",
			message: "Token tidak ditemukan",
		};
	}

	try {
		const res = await fetch(`${process.env.API_URL}/exam-submission`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				examId,
				answers,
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
			message: "Hasil ujian berhasil dikirim",
		};
	} catch (error) {
		console.error("Submit exam error:", error);
		return {
			status: "error",
			message: "Gagal terhubung ke server.",
		};
	}
}
