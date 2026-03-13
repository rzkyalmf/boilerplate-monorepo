import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useAtomValue, useSetAtom } from "jotai";
import toast from "react-hot-toast";
import {
	diagnosisTokenAtom,
	resetDiagnosisStateAtom,
} from "@/features/mizaj-scanner/stores/diagnosis-store";
import { api } from "@/lib/api";

export const useSubmitDiagnosis = () => {
	const navigate = useNavigate();
	const token = useAtomValue(diagnosisTokenAtom);
	const resetDiagnosisState = useSetAtom(resetDiagnosisStateAtom);
	const setToken = useSetAtom(diagnosisTokenAtom);

	return useMutation({
		mutationKey: ["submit-diagnosis"],
		mutationFn: async (formData: FormData) => {
			if (!token) {
				throw new Error("Kode sesi tidak ditemukan. Silakan login ulang.");
			}

			const requestData = new FormData();

			formData.forEach((value, key) => {
				requestData.append(key, value);
			});

			requestData.append("token", token);

			const baseUrl = import.meta.env.VITE_API_EDEN_URL;
			const res = await fetch(
				`${baseUrl}/api/v1/public/free-diagnosis/diagnosis-question/submit`,
				{
					method: "POST",
					body: requestData,
				},
			);

			if (!res.ok) {
				const text = await res.text();
				throw new Error(text || "Gagal mengirim diagnosis");
			}

			const result = await res.json();

			const slug = result?.data?.slug;
			if (!slug) {
				throw new Error("Respon server tidak valid.");
			}

			return slug;
		},

		onSuccess: async (slug) => {
			resetDiagnosisState();
			setToken(null);
			try {
				await api.api.v1.public["free-diagnosis"].logout.post();
			} catch {
				toast.error("Gagal menghapus sesi");
			}
			navigate({ to: `/mizaj-result/${slug}` });
		},

		onError: (err) => {
			toast.error(
				err instanceof Error ? err.message : "Gagal mengirim diagnosis",
			);
		},
	});
};

// --- Auth Mutations ---
export const useVerifyAccessCode = () => {
	const navigate = useNavigate();
	const setToken = useSetAtom(diagnosisTokenAtom);

	return useMutation({
		mutationKey: ["verify-mizaj-code"],
		mutationFn: async (code: string) => {
			const { data, error } = await api.api.v1.public[
				"free-diagnosis"
			].verify.post({
				code,
			});

			if (error) {
				throw new Error(error.value?.message || "Kode akses tidak valid");
			}
			return data.data;
		},
		onSuccess: (data) => {
			setToken(data);
			toast.success("Kode valid! Mengarahkan ke diagnosis...");
			navigate({ to: "/mizaj-scanner/diagnosis" });
		},
		onError: (err) => {
			toast.error(err instanceof Error ? err.message : "Verifikasi gagal");
		},
	});
};

export const useLogoutDiagnosis = () => {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const setToken = useSetAtom(diagnosisTokenAtom);

	return useMutation({
		mutationKey: ["logout-mizaj"],
		mutationFn: async () => {
			const { error } = await api.api.v1.public["free-diagnosis"].logout.post();
			if (error) throw new Error("Logout gagal");
		},
		onSuccess: () => {
			setToken(null);
			queryClient.removeQueries({ queryKey: ["diagnosis-me"] });
			navigate({ to: "/mizaj-scanner" });
		},
		onError: (_err) => {
			toast.error("Gagal keluar sesi");
		},
	});
};
