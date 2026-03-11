import type { JiwaDominantType } from "@ithbi/ui/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { sanitizeHTML } from "@/lib/utils";
import { api } from "@/utils/api";
import type { DiagnosisResultDetailData } from "./queries";

// --- Update Diagnosis ---
interface UpdateDiagnosisInput {
	slug: string;
	patient: {
		name: string;
		age: number;
		gender: "MALE" | "FEMALE";
		mentor: string;
		whatsapp: string;
		province: string;
		season: string;
		maritalStatus: string;
		childrenCount: number;
		complaint: string;
		treatment: string;
		diseases: string[];
		tonguePhoto?: File | null;
		attachments?: File[];
	};
	diagnosis: {
		mizajCategoryId: string;
		indicationCategoryId: string;
		jiwaDominantType: JiwaDominantType;
		diseaseFormulas: string;
		diseaseDetails: string;
		mizajCategoryDetails: string;
		indicationDetails: string;
	};
}

export const useUpdateDiagnosis = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ slug, patient, diagnosis }: UpdateDiagnosisInput) => {
			// Sanitize HTML fields and structure the payload correctly
			const sanitizedDiagnosis = {
				diseaseFormulas: diagnosis.diseaseFormulas,
				diseaseDetails: sanitizeHTML(diagnosis.diseaseDetails),
				mizajCategoryDetails: sanitizeHTML(diagnosis.mizajCategoryDetails),
				indicationCategoryDetails: sanitizeHTML(diagnosis.indicationDetails),
				mizajCategoryId: diagnosis.mizajCategoryId,
				indicationCategoryId: diagnosis.indicationCategoryId,
				jiwaDominantType: diagnosis.jiwaDominantType,
			};

			const patientData = {
				name: patient.name,
				age: patient.age,
				gender: patient.gender,
				mentor: patient.mentor,
				whatsapp: patient.whatsapp,
				province: patient.province,
				season: patient.season,
				maritalStatus: patient.maritalStatus,
				childrenCount: patient.childrenCount,
				complaint: patient.complaint,
				treatment: patient.treatment,
			};

			const payload = {
				dataForm: JSON.stringify(patientData),
				dataResult: JSON.stringify(sanitizedDiagnosis),
				diseases: JSON.stringify(patient.diseases),
				...(patient.tonguePhoto && { tonguePhoto: patient.tonguePhoto }),
				...(patient.attachments &&
					patient.attachments.length > 0 && {
						attachments: patient.attachments,
					}),
			};

			const { data: res, error } = await api.api.v1["diagnosis-question"]({
				slug,
			}).patch(payload);

			if (error) {
				throw new Error("Gagal memperbarui diagnosis");
			}

			return res;
		},
		onMutate: async (newData: UpdateDiagnosisInput) => {
			await queryClient.cancelQueries({
				queryKey: ["diagnosis-result", newData.slug],
			});

			const previousResult =
				queryClient.getQueryData<DiagnosisResultDetailData>([
					"diagnosis-result",
					newData.slug,
				]);

			if (previousResult) {
				queryClient.setQueryData<DiagnosisResultDetailData>(
					["diagnosis-result", newData.slug],
					(old) => {
						if (!old) return previousResult;
						return {
							...old,
							patient: {
								...old.patient,
								...newData.patient,
							},
							diagnosis: {
								...old.diagnosis,
								...newData.diagnosis,
							},
						};
					},
				);
			}

			return { previousResult };
		},
		onError: (err, newData, context) => {
			if (context?.previousResult) {
				queryClient.setQueryData(
					["diagnosis-result", newData.slug],
					context.previousResult,
				);
			}
			toast.error(err.message);
		},
		onSettled: (_data, _error, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis-result", variables.slug],
			});
			queryClient.invalidateQueries({ queryKey: ["history-analysis"] });
		},
		onSuccess: () => {
			toast.success("Diagnosis berhasil diperbarui");
		},
	});
};

export const useToggleFreeMizajCode = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ code }: { code: string }) => {
			const { data, error } = await api.api.v1["free-diagnosis"]
				.code({ code })
				.toggle.patch();

			if (error) {
				throw new Error("Gagal mengubah status kode akses");
			}

			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["free-mizaj-codes"],
			});
			toast.success("Status kode akses berhasil diubah");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

// --- Mentor Notes Mutations ---
interface CreateMentorNoteInput {
	slug: string;
	progressNumber?: string;
	durationText?: string;
	medicines?: string;
	therapies?: string;
	patientResponse?: string;
	whatsappScreenshot?: File | null;
	audioFile?: File | null;
}

interface UpdateMentorNoteInput {
	slug: string;
	noteId: string;
	progressNumber: string;
	durationText: string;
	medicines: string;
	therapies: string;
	patientResponse: string;
	whatsappScreenshot?: File | null;
	audioFile?: File | null;
}

type MentorNoteApiPayload = {
	progressNumber?: string;
	durationText?: string;
	medicines?: string;
	therapies?: string;
	patientResponse?: string;
	whatsappScreenshot?: File | null;
	audioFile?: File | null;
};

export const useCreateMentorNote = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (input: CreateMentorNoteInput) => {
			const {
				slug,
				progressNumber,
				durationText,
				medicines,
				therapies,
				patientResponse,
				whatsappScreenshot,
				audioFile,
			} = input;

			const payload: MentorNoteApiPayload = {};
			if (progressNumber) payload.progressNumber = progressNumber;
			if (durationText) payload.durationText = durationText;
			if (medicines) payload.medicines = medicines;
			if (therapies) payload.therapies = therapies;
			if (patientResponse) payload.patientResponse = patientResponse;
			if (whatsappScreenshot) payload.whatsappScreenshot = whatsappScreenshot;
			if (audioFile) payload.audioFile = audioFile;

			const { data, error } = await api.api.v1.diagnosis
				.result({ slug })
				["mentor-notes"].post(payload);

			if (error) {
				throw new Error(
					error.value
						? JSON.stringify(error.value)
						: "Gagal membuat catatan mentor",
				);
			}

			return data;
		},
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["mentor-notes", variables.slug],
			});
			toast.success("Catatan mentor berhasil dibuat");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateMentorNote = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (input: UpdateMentorNoteInput) => {
			const {
				slug,
				noteId,
				progressNumber,
				durationText,
				medicines,
				therapies,
				patientResponse,
				whatsappScreenshot,
				audioFile,
			} = input;

			const payload: MentorNoteApiPayload = {
				progressNumber,
				durationText,
				medicines,
				therapies,
				patientResponse,
			};

			if (whatsappScreenshot) payload.whatsappScreenshot = whatsappScreenshot;
			if (audioFile) payload.audioFile = audioFile;

			const { data, error } = await api.api.v1.diagnosis
				.result({ slug })
				["mentor-notes"]({ mentorNoteId: noteId })
				.patch(payload);

			if (error) {
				throw new Error(
					error.value
						? JSON.stringify(error.value)
						: "Gagal memperbarui catatan mentor",
				);
			}

			return data;
		},
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["mentor-notes", variables.slug],
			});
			toast.success("Catatan mentor berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteMentorNote = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ slug, noteId }: { slug: string; noteId: string }) => {
			const { data, error } = await api.api.v1.diagnosis
				.result({ slug })
				["mentor-notes"]({ mentorNoteId: noteId })
				.delete();

			if (error) {
				throw new Error("Gagal menghapus catatan mentor");
			}

			return data;
		},
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["mentor-notes", variables.slug],
			});
			toast.success("Catatan mentor berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteAttachment = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ path }: { path: string }) => {
			const { data, error } = await api.api.v1.file.delete({ path });

			if (error) {
				throw new Error("Gagal menghapus lampiran");
			}

			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis-result"],
			});
			toast.success("Lampiran berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateFreeMizajCode = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ points }: { points: number }) => {
			const { data, error } = await api.api.v1["free-diagnosis"][
				"create-code"
			].post({
				points,
			});

			if (error) {
				throw new Error(
					error.value ? String(error.value) : "Gagal membuat kode akses",
				);
			}

			return data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["free-mizaj-codes"],
			});
			toast.success("Kode akses berhasil dibuat");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useAssignFormula = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({
			slug,
			formulaId,
		}: {
			slug: string;
			formulaId: string;
		}) => {
			const { data, error } = await api.api.v1.diagnosis.result.formulas.post({
				slug,
				formulaId,
			});

			if (error) {
				throw new Error("Gagal memilih formula");
			}

			return data;
		},
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis-result", variables.slug],
			});
			toast.success("Formula berhasil dipilih");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};
