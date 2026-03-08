"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import type { BaseResponse } from "@/types/api/responses";

export async function updateBatch(formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		return {
			status: "error",
			message: "Token tidak ditemukan",
		};
	}

	const premiumClassId = formData.get("premiumClassId") as string;
	const batchId = formData.get("batchId") as string;
	const batchName = formData.get("batchName") as string;
	const date = formData.get("date") as string;

	try {
		const res = await fetch(`${process.env.API_URL}/batch/${batchId}`, {
			method: "PATCH",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				premiumClassId,
				batchName,
				date,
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
			message: "Batch berhasil diperbarui",
		};
	} catch (error) {
		console.error("Update error:", error);
		return {
			status: "error",
			message: "Gagal terhubung ke server.",
		};
	}
}

export async function createBatch(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const premiumClassId = formData.get("premiumClassId") as string;

	try {
		const res = await fetch(`${process.env.API_URL}/batch`, {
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
			message: "Batch berhasil dibuat",
		};
	} catch (error) {
		console.error("Update error:", error);
	}
}

export async function deleteBatch(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const id = formData.get("batchPremiumClassId") as string;

	try {
		const res = await fetch(
			`${process.env.API_URL}/batch-premium-class/${id}`,
			{
				method: "DELETE",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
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
			message: "Batch berhasil dihapus",
		};
	} catch (error) {
		console.error("Update error:", error);
	}
}

export async function updateToggleActive(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const id = formData.get("batchPremiumClassId") as string;

	try {
		const res = await fetch(
			`${process.env.API_URL}/batch-premium-class/toggle-active`,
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
