export type CreateMentorNote = {
	progressNumber?: number | null;
	durationText?: string | null;
	medicines?: string | null;
	therapies?: string | null;
	patientResponse?: string | null;
	waScreenshotPath?: string | null;
	audioPath?: string | null;
};

import type { MentorNote } from "../../../../../generated/prisma/client.js";
export type UpdateMentorNote = Partial<MentorNote>;
