import type { TensiResult } from "../../../../../generated/prisma/client.js";

export type CreateTensiResult = Omit<TensiResult, "id" | "createdAt">;
