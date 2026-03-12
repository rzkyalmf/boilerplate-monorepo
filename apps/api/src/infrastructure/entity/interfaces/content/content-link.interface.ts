import type {
	ContentKey,
	ContentLink,
} from "../../../../../generated/prisma/client.js";
import type {
	CreateContentLink,
	UpdateContentLink,
} from "../../types/content/content-link.type.js";

export interface IContentLink {
	getAll: () => Promise<ContentLink[]>;
	getOne: (key: ContentKey) => Promise<ContentLink | null>;
	create: (data: CreateContentLink) => Promise<ContentLink>;
	update: (key: ContentKey, data: UpdateContentLink) => Promise<ContentLink>;
	delete: (key: ContentKey) => Promise<void>;
}
