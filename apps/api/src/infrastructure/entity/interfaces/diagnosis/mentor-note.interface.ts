import type { MentorNote } from "../../../../../generated/prisma/client.js";
import type {
	CreateMentorNote,
	UpdateMentorNote,
} from "../../types/diagnosis/mentor-note.type.js";

export interface IMentorNote {
	create: (
		mizajDiagnosisResultId: string,
		data: CreateMentorNote,
	) => Promise<MentorNote>;
	getAllByDiagnosisResultId: (
		mizajDiagnosisResultId: string,
	) => Promise<MentorNote[]>;
	getOne: (id: string) => Promise<MentorNote | null>;
	update: (id: string, data: UpdateMentorNote) => Promise<MentorNote>;
	delete: (id: string) => Promise<boolean>;
}
