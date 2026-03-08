import { cookies } from "next/headers";

import type { ListResponse } from "@/types/api/responses";
import type { BatchPremiumClass } from "@/types/models/batch";

export async function getAllBatch(id: string) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		console.warn("Token tidak ditemukan");
		return [];
	}

	try {
		const res = await fetch(
			`${process.env.API_URL}/batch-premium-class?premiumClassId=${id}`,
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

		const response = (await res.json()) as ListResponse<BatchPremiumClass>;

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
