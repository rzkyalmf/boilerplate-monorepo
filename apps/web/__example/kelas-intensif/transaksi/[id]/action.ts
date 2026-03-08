"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import type { BaseResponse } from "@/types/api/responses";

export async function updateOnBanned(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const id = formData.get("premiumClassAccessId") as string;

	try {
		const res = await fetch(
			`${process.env.API_URL}/premium-class-access/banned`,
			{
				method: "PATCH",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					id,
				}),
			},
		);

		const result = (await res.json()) as BaseResponse;

		if (result.status !== "success") {
			console.error(result);
			return result;
		}

		revalidatePath("/");

		return {
			status: "success",
			message: "Data berhasil diperbarui",
		};
	} catch (error) {
		console.error("Update error:", error);
	}
}

export async function createManualInstallmentPayment(
	_state: unknown,
	formData: FormData,
) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		return {
			status: "error",
			message: "Token tidak ditemukan.",
		} as BaseResponse;
	}

	const payload = {
		transactionPremiumClassId: formData.get(
			"transactionPremiumClassId",
		) as string,
	};

	try {
		const res = await fetch(
			`${process.env.API_URL}/installment-payment/manual`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify(payload),
			},
		);

		const result = (await res.json()) as BaseResponse;

		if (result.status !== "success") {
			console.error(result);
			return result;
		}

		revalidatePath("/");

		return {
			status: "success",
			message: "Cicilan berhasil diperbarui secara manual",
		} as BaseResponse;
	} catch (err) {
		console.error("Manual installment error:", err);
		return {
			status: "error",
			message: "Gagal terhubung ke server.",
		} as BaseResponse;
	}
}
