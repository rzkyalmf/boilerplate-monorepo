import type { TensiFormula } from "../../../../../generated/prisma/client.js";

// Type untuk membuat TensiFormula baru
export type CreateTensiFormula = Omit<TensiFormula, "id" | "tensiResults">;

// Type untuk mengupdate TensiFormula
export type UpdateTensiFormula = Partial<CreateTensiFormula>;
