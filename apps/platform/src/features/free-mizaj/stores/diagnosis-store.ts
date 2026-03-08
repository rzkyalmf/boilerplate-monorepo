import { atom } from "jotai";
import { atomWithStorage, createJSONStorage } from "jotai/utils";
import { z } from "zod";

/* =====================================================
   SCHEMAS
===================================================== */

export const patientSchema = z.object({
	name: z.string().min(1, "Nama wajib diisi"),
	age: z.coerce.number().min(1, "Umur wajib diisi"),
	gender: z.enum(["MALE", "FEMALE"]),
	whatsapp: z.string().min(10, "Nomor WhatsApp tidak valid"),
	province: z.string().min(1, "Provinsi wajib dipilih"),
	season: z.string().optional(),
	maritalStatus: z.string().optional(),
	childrenCount: z.coerce.number().optional(),
	complaint: z.string().optional(),
	treatment: z.string().optional(),
	diseases: z.array(z.string()).default([]),

	// ❗ File TIDAK disimpan ke storage
	// Simpan hanya di memory (lebih clean & predictable)
	tonguePhoto: z.instanceof(File).nullable().optional(),
	attachments: z.array(z.instanceof(File)).optional(),
});

export type PatientData = z.infer<typeof patientSchema>;

export const diagnosisMethodSchema = z.enum(["SOAL", "TENSI"]);
export type DiagnosisMethod = z.infer<typeof diagnosisMethodSchema>;

export type Answer = {
	questionId: string;
	choiceId: string;
	choiceText?: string | null;
};

/* =====================================================
   INITIAL STATE
===================================================== */

export type DiagnosisState = {
	step: number;
	patient: PatientData;
	method: DiagnosisMethod | null;
	answers: Answer[];
	token: string | null;
};

const initialState: DiagnosisState = {
	step: 0,
	patient: {
		name: "",
		age: 0,
		gender: "MALE",
		whatsapp: "",
		province: "",
		season: "",
		maritalStatus: "",
		childrenCount: 0,
		complaint: "",
		treatment: "",
		diseases: [],
		tonguePhoto: null,
		attachments: [],
	},
	method: null,
	answers: [],
	token: null,
};

/* =====================================================
   ROOT ATOM (SINGLE SOURCE OF TRUTH)
===================================================== */

const baseStorage = createJSONStorage<DiagnosisState>(() => sessionStorage);

export const diagnosisAtom = atomWithStorage<DiagnosisState>(
	"mizaj_diagnosis_state",
	initialState,
	{
		...baseStorage,
		getItem: (key, initialValue) => {
			const stored = baseStorage.getItem(key, initialValue);

			// Merge safely with initial state
			return {
				...initialState,
				...stored,
				answers: Array.isArray(stored?.answers) ? stored.answers : [],
			};
		},
	},
);

/* =====================================================
   DERIVED ATOMS (CLEAN ACCESS)
===================================================== */

// Step
export const diagnosisStepAtom = atom(
	(get) => get(diagnosisAtom).step,
	(get, set, update: number | ((prev: number) => number)) => {
		const prev = get(diagnosisAtom);
		const nextStep = typeof update === "function" ? update(prev.step) : update;

		set(diagnosisAtom, {
			...prev,
			step: nextStep,
		});
	},
);

// Patient
export const patientDataAtom = atom(
	(get) => get(diagnosisAtom).patient,
	(get, set, update: PatientData | ((prev: PatientData) => PatientData)) => {
		const prev = get(diagnosisAtom);
		const nextPatient =
			typeof update === "function" ? update(prev.patient) : update;

		set(diagnosisAtom, {
			...prev,
			patient: nextPatient,
		});
	},
);

// Method
export const diagnosisMethodAtom = atom(
	(get) => get(diagnosisAtom).method,
	(get, set, method: DiagnosisMethod | null) => {
		const prev = get(diagnosisAtom);
		set(diagnosisAtom, {
			...prev,
			method,
		});
	},
);

// Answers
export const questionnaireAnswersAtom = atom(
	(get) => {
		const state = get(diagnosisAtom);
		return Array.isArray(state.answers) ? state.answers : [];
	},
	(get, set, update: Answer[] | ((prev: Answer[]) => Answer[])) => {
		const prevState = get(diagnosisAtom);
		const prevAnswers = Array.isArray(prevState.answers)
			? prevState.answers
			: [];

		const nextAnswers =
			typeof update === "function" ? update(prevAnswers) : update;

		set(diagnosisAtom, {
			...prevState,
			answers: nextAnswers,
		});
	},
);

// Token
export const diagnosisTokenAtom = atom(
	(get) => get(diagnosisAtom).token,
	(get, set, token: string | null) => {
		const prev = get(diagnosisAtom);
		set(diagnosisAtom, {
			...prev,
			token,
		});
	},
);

/* =====================================================
   RESET ACTION
===================================================== */

export const resetDiagnosisStateAtom = atom(null, (_, set) => {
	set(diagnosisAtom, initialState);
});
