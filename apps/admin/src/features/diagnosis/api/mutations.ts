import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import type { JiwaDominantType } from "@/features/diagnosis/types";
import { sanitizeHTML } from "@/lib/utils";
import { api } from "@/utils/api";
import type { DiagnosisResultDetailData, TensiFormulaItem } from "./queries";

type UpdateTensiFormulaPayload = {
	id: string;
	name: string;
	description: string;
	ageCategory: "ADULT" | "CHILD";
	sistolikMin: number;
	sistolikMax: number;
	diastolikMin: number;
	diastolikMax: number;
	heartRateMin: number;
	heartRateMax: number;
	oxygenSaturationMin: number;
	oxygenSaturationMax: number;
};

export const useCreateTensiFormula = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "tensi-formula", "create"],
		mutationFn: async () => {
			const { data, error } = await api.api.v1["tensi-formula"].post();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal membuat formula tensi";
				throw new Error(message);
			}

			return data.data as TensiFormulaItem;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "tensi-formula"],
			});
			toast.success("Formula tensi berhasil dibuat");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateTensiFormula = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "tensi-formula", "update"],
		mutationFn: async (payload: UpdateTensiFormulaPayload) => {
			const { id, ...body } = payload;
			const { error } = await api.api.v1["tensi-formula"]({ id }).patch(body);

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui formula tensi";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "tensi-formula"],
			});
			toast.success("Formula tensi berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteTensiFormula = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "tensi-formula", "delete"],
		mutationFn: async (id: string) => {
			const { error } = await api.api.v1["tensi-formula"]({ id }).delete();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menghapus formula tensi";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "tensi-formula"],
			});
			toast.success("Formula tensi berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateIndicationCategory = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "indication-category", "update"],
		mutationFn: async (payload: {
			id: string;
			type: string;
			details: string;
		}) => {
			const { id, ...body } = payload;
			const { error } = await api.api.v1["indication-category"]({ id }).patch({
				type: body.type,
				details: body.details,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui indikasi";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "indication-category"],
			});
			toast.success("Indikasi berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateMizajCategory = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "mizaj-category", "update"],
		mutationFn: async (payload: {
			id: string;
			type: string;
			details: string;
		}) => {
			const { id, ...body } = payload;
			const { error } = await api.api.v1["mizaj-category"]({ id }).patch({
				type: body.type,
				details: body.details,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui kategori mizaj";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "mizaj-category"],
			});
			toast.success("Kategori mizaj berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateDisease = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "disease", "create"],
		mutationFn: async (payload: { name: string }) => {
			const { data, error } = await api.api.v1.disease.post({
				name: payload.name,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal membuat penyakit";
				throw new Error(message);
			}

			return data.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["diagnosis", "disease"] });
			toast.success("Penyakit berhasil dibuat");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateDisease = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "disease", "update"],
		mutationFn: async (payload: { id: string; name: string }) => {
			const { id, name } = payload;
			const { error } = await api.api.v1.disease({ id }).patch({ name });

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui penyakit";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["diagnosis", "disease"] });
			toast.success("Penyakit berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteDisease = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "disease", "delete"],
		mutationFn: async (id: string) => {
			const { error } = await api.api.v1.disease({ id }).delete();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menghapus penyakit";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["diagnosis", "disease"] });
			toast.success("Penyakit berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useCreateTreatmentFormula = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "treatment-formula", "create"],
		mutationFn: async (payload: {
			name: string;
			description: string | null;
			diseaseIds: string[];
		}) => {
			const { data, error } = await api.api.v1["treatment-formula"].post({
				name: payload.name,
				description: payload.description,
				diseaseIds: payload.diseaseIds,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal membuat treatment formula";
				throw new Error(message);
			}

			return data.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "treatment-formula"],
			});
			toast.success("Treatment formula berhasil dibuat");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useUpdateTreatmentFormula = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "treatment-formula", "update"],
		mutationFn: async (payload: {
			id: string;
			name: string;
			description: string | null;
			diseaseIds: string[];
		}) => {
			const { id, ...body } = payload;
			const { error } = await api.api.v1["treatment-formula"]({ id }).patch({
				name: body.name,
				description: body.description,
				diseaseIds: body.diseaseIds,
			});

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal memperbarui treatment formula";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "treatment-formula"],
			});
			toast.success("Treatment formula berhasil diperbarui");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

export const useDeleteTreatmentFormula = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationKey: ["diagnosis", "treatment-formula", "delete"],
		mutationFn: async (id: string) => {
			const { error } = await api.api.v1["treatment-formula"]({ id }).delete();

			if (error) {
				const message =
					(error.value as { message?: string })?.message ??
					"Gagal menghapus treatment formula";
				throw new Error(message);
			}
		},
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "treatment-formula"],
			});
			toast.success("Treatment formula berhasil dihapus");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};

type UpdateDiagnosisInput = {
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
};

export const useUpdateDiagnosis = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async ({ slug, patient, diagnosis }: UpdateDiagnosisInput) => {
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

			const { error } = await api.api.v1["diagnosis-question"]({ slug }).patch(
				payload,
			);

			if (error) {
				throw new Error("Gagal memperbarui diagnosis");
			}
		},
		onMutate: async (newData: UpdateDiagnosisInput) => {
			await queryClient.cancelQueries({
				queryKey: ["diagnosis", "result-detail", newData.slug],
			});

			const previousResult =
				queryClient.getQueryData<DiagnosisResultDetailData>([
					"diagnosis",
					"result-detail",
					newData.slug,
				]);

			if (previousResult) {
				queryClient.setQueryData<DiagnosisResultDetailData>(
					["diagnosis", "result-detail", newData.slug],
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
					["diagnosis", "result-detail", newData.slug],
					context.previousResult,
				);
			}
			toast.error(err.message);
		},
		onSettled: (_data, _error, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "result-detail", variables.slug],
			});
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "results-admin"],
			});
		},
		onSuccess: () => {
			toast.success("Diagnosis berhasil diperbarui");
		},
	});
};

type MentorNoteInput = {
	slug: string;
	progressNumber?: string;
	durationText?: string;
	medicines?: string;
	therapies?: string;
	patientResponse?: string;
	whatsappScreenshot?: File | null;
	audioFile?: File | null;
};

type MentorNoteUpdateInput = MentorNoteInput & {
	noteId: string;
	progressNumber: string;
	durationText: string;
	medicines: string;
	therapies: string;
	patientResponse: string;
};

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
		mutationFn: async (input: MentorNoteInput) => {
			const payload: MentorNoteApiPayload = {};
			if (input.progressNumber) payload.progressNumber = input.progressNumber;
			if (input.durationText) payload.durationText = input.durationText;
			if (input.medicines) payload.medicines = input.medicines;
			if (input.therapies) payload.therapies = input.therapies;
			if (input.patientResponse)
				payload.patientResponse = input.patientResponse;
			if (input.whatsappScreenshot)
				payload.whatsappScreenshot = input.whatsappScreenshot;
			if (input.audioFile) payload.audioFile = input.audioFile;

			const { data, error } = await api.api.v1.diagnosis
				.result({ slug: input.slug })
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
		onSuccess: (_data, variables) => {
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
		mutationFn: async (input: MentorNoteUpdateInput) => {
			const payload: MentorNoteApiPayload = {
				progressNumber: input.progressNumber,
				durationText: input.durationText,
				medicines: input.medicines,
				therapies: input.therapies,
				patientResponse: input.patientResponse,
			};
			if (input.whatsappScreenshot)
				payload.whatsappScreenshot = input.whatsappScreenshot;
			if (input.audioFile) payload.audioFile = input.audioFile;

			const { data, error } = await api.api.v1.diagnosis
				.result({ slug: input.slug })
				["mentor-notes"]({ mentorNoteId: input.noteId })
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
		onSuccess: (_data, variables) => {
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
		onSuccess: (_data, variables) => {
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
				queryKey: ["diagnosis", "result-detail"],
			});
			toast.success("Lampiran berhasil dihapus");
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
		onSuccess: (_data, variables) => {
			queryClient.invalidateQueries({
				queryKey: ["diagnosis", "result-detail", variables.slug],
			});
			toast.success("Formula berhasil dipilih");
		},
		onError: (error) => {
			toast.error(error.message);
		},
	});
};
