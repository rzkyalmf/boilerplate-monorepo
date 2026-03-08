import { cookies } from "next/headers";

import type { ListResponse, SingleResponse } from "@/types/api/responses";
import type {
	PremiumClass,
	PremiumClassGetOne,
} from "@/types/models/premium-class";

export async function getAllPremiumClass() {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		console.warn("Token tidak ditemukan");
		return [];
	}

	try {
		const res = await fetch(`${process.env.API_URL}/premium-class`, {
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

		const response = (await res.json()) as ListResponse<PremiumClass>;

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
