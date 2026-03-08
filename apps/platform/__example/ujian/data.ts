import { cookies } from "next/headers";

import type { ListResponse, SingleResponse } from "@/types/api/responses";
import type { ChapterDetail } from "@/types/models/chapter";
import type { Exam, ExamSubmission } from "@/types/models/exam";
import type { PremiumClassGetOne } from "@/types/models/premium-class";
import type { Question } from "@/types/models/question";

export async function getAllQuestionByExamId(id: string) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		console.warn("Token tidak ditemukan");
		return [];
	}

	try {
		const res = await fetch(`${process.env.API_URL}/question?examId=${id}`, {
			cache: "no-cache",
			method: "GET",
			headers: {
				Accept: "application/json",
				Authorization: `Bearer ${token}`,
			},
		});

		if (!res.ok) {
			console.error("Fetch gagal:", res.statusText);
			return [];
		}

		const response = (await res.json()) as ListResponse<Question>;

		if (response.status !== "success") {
			console.error("API error:", response.message);
			return [];
		}

		return response.data;
	} catch (error) {
		console.error("GetAll Error:", error);
		return [];
	}
}

export async function getOnePremiumClass(id: string) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		console.warn("Token tidak ditemukan");
		return null;
	}

	try {
		const res = await fetch(`${process.env.API_URL}/premium-class/${id}`, {
			cache: "no-cache",
			method: "GET",
			headers: {
				Accept: "application/json",
				Authorization: `Bearer ${token}`,
			},
		});

		if (!res.ok) {
			console.error("Fetch gagal:", res.statusText);
			return null;
		}

		const response = (await res.json()) as SingleResponse<PremiumClassGetOne>;

		if (response.status !== "success") {
			console.error("API error:", response.message);
			return null;
		}

		return response.data;
	} catch (error) {
		console.error("GetOne Error:", error);
		return null;
	}
}

export async function getAllChaptersBySlug(slug: string) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		console.warn("Token tidak ditemukan");
		return [];
	}

	try {
		const res = await fetch(`${process.env.API_URL}/chapter/class/${slug}`, {
			cache: "no-cache",
			method: "GET",
			headers: {
				Accept: "application/json",
				Authorization: `Bearer ${token}`,
			},
		});

		if (!res.ok) {
			console.error("Fetch gagal:", res.statusText);
			return [];
		}

		const response = (await res.json()) as ListResponse<ChapterDetail>;

		if (response.status !== "success") {
			console.error("API error:", response.message);
			return [];
		}

		return response.data;
	} catch (error) {
		console.error("GetAll Error:", error);
		return [];
	}
}

export async function checkExamSubmission(examId: string) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		return null;
	}

	try {
		const res = await fetch(
			`${process.env.API_URL}/exam-submission/${examId}`,
			{
				method: "GET",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
			},
		);

		if (res.status === 404) {
			// User belum submit ujian
			return null;
		}

		if (!res.ok) {
			console.error("Check submission error:", res.status, res.statusText);
			return null;
		}

		const result = (await res.json()) as SingleResponse<ExamSubmission>;

		if (result.status !== "success") {
			console.error("Check submission failed:", result);
			return null;
		}

		return result;
	} catch (error) {
		console.error("Check submission error:", error);
		return null;
	}
}

export async function getOneExamByChapterSlug(chapterSlug: string) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		console.warn("Token tidak ditemukan");
		return null;
	}

	try {
		const res = await fetch(`${process.env.API_URL}/exam/${chapterSlug}`, {
			cache: "no-cache",
			method: "GET",
			headers: {
				Accept: "application/json",
				Authorization: `Bearer ${token}`,
			},
		});

		if (!res.ok) {
			console.error("Fetch gagal:", res.statusText);
			return null;
		}

		const response = (await res.json()) as SingleResponse<Exam>;

		if (response.status !== "success") {
			console.error("API error:", response.message);
			return null;
		}

		return response.data;
	} catch (error) {
		console.error("GetOne Error:", error);
		return null;
	}
}
