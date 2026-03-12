import type {
	ContentKey,
	ContentLink,
} from "../../../../../generated/prisma/client.js";

export type CreateContentLink = Pick<ContentLink, "key" | "url">;
export type UpdateContentLink = Partial<Pick<ContentLink, "url">>;

export type ContentLinkKey = ContentKey;
