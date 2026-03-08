import { cookies } from "next/headers";

import type { ListResponse, SingleResponse } from "@/types/api/responses";
import type { Chapter } from "@/types/models/chapter";

export async function getAllChaptersByPremiumClassId(id: string) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		console.warn("Token tidak ditemukan");
		return [];
	}

	try {
		const res = await fetch(
			`${process.env.API_URL}/chapter?premiumClassId=${id}`,
			{
				cache: "no-cache",
				method: "GET",
				headers: {
					Accept: "application/json",
					Authorization: `Bearer ${token}`,
				},
			},
		);

		if (!res.ok) {
			console.error("Fetch gagal:", res.statusText);
			return [];
		}

		const response = (await res.json()) as ListResponse<Chapter>;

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

export async function getOneChapter(id: string) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		console.warn("Token tidak ditemukan");
		return null;
	}

	try {
		const res = await fetch(`${process.env.API_URL}/chapter/${id}`, {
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

		const response = (await res.json()) as SingleResponse<Chapter>;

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
