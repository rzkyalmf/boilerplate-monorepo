export type MentorNoteRecord = {
	id: string;
	progressNumber?: number | string | null;
	durationText?: string | null;
	createdAt: string | Date;
	medicines?: string | null;
	therapies?: string | null;
	patientResponse?: string | null;
	waScreenshotPath?: string | null;
	audioPath?: string | null;
};

export type MentorNoteCreateInput = {
	progressNumber: string;
	durationText: string;
	medicines: string;
	therapies: string;
	patientResponse: string;
	whatsappScreenshot: File | null;
	audioFile: File | null;
};

export type MentorNoteUpdateInput = MentorNoteCreateInput & {
	noteId: string;
};
