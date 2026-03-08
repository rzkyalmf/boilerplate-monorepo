"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import type { BaseResponse } from "@/types/api/responses";

export async function updatePremiumClass(formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		return {
			status: "error",
			message: "Token tidak ditemukan",
		};
	}

	const premiumClassId = formData.get("premiumClassId") as string;
	const title = formData.get("title") as string;
	const levelRaw = formData.get("level") as string;
	const level = levelRaw === "-" ? undefined : levelRaw;
	const type = formData.get("typeClass") as
		| "Intensif"
		| "Praktikum"
		| "Tambahan";
	const typeClass = type.toUpperCase();

	const price = Number(formData.get("price"));
	const installmentPerMonth = Number(formData.get("installmentPerMonth"));
	const installmentMonths = Number(formData.get("installmentMonths"));

	const isInstallmentAvailable =
		formData.get("isInstallmentAvailable") === "true";

	try {
		const res = await fetch(
			`${process.env.API_URL}/premium-class/${premiumClassId}`,
			{
				method: "PATCH",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify({
					title,
					level,
					typeClass,
					price,
					isInstallmentAvailable,
					installmentPerMonth,
					installmentMonths,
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
			message: "Premium class berhasil diperbarui",
		};
	} catch (error) {
		console.error("Update error:", error);
		return {
			status: "error",
			message: "Gagal terhubung ke server.",
		};
	}
}

export async function createPremiumClass(_state: unknown, _formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	try {
		const res = await fetch(`${process.env.API_URL}/premium-class`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify({
				title: "Kelas Intensif Baru",
				level: "Basic",
				typeClass: "TEORI",
				price: 0,
				isInstallmentAvailable: false,
				installmentPerMonth: 0,
				installmentMonths: 0,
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
			message: "Premium class berhasil dibuat",
		};
	} catch (error) {
		console.error("Create premium class error:", error);
		return {
			status: "error",
			message: "Gagal terhubung ke server.",
		};
	}
}

export async function deletePremiumClass(_state: unknown, formData: FormData) {
	const token = (await cookies()).get("token")?.value;

	if (!token) {
		throw new Error("Token not found");
	}

	const premiumClassId = formData.get("premiumClassId") as string;

	try {
		const res = await fetch(
			`${process.env.API_URL}/premium-class/${premiumClassId}`,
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
			message: "Premium class berhasil dihapus",
		};
	} catch (error) {
		console.error("Delete premium class error:", error);
		return {
			status: "error",
			message: "Gagal terhubung ke server.",
		};
	}
}
