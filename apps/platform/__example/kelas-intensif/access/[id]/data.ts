import { cookies } from "next/headers";

import type { ListResponse } from "@/types/api/responses";
import type { TransactionForAdmin } from "@/types/models/transaction";

export default async function getAllTransaction(premiumClassId: string) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		console.warn("Token tidak ditemukan");
		return [];
	}

	try {
		const res = await fetch(
			`${process.env.API_URL}/transactions-premium-class/banned/${premiumClassId}`,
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

		const response = (await res.json()) as ListResponse<TransactionForAdmin>;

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
