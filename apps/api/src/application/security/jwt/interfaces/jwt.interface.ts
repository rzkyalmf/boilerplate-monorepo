import type { User } from "../../../../../generated/prisma/client.js";

export type JWTPayload = Pick<User, "id" | "role"> & {
	type: string;
};

export type DiagnosisJWT = {
	code: string;
};

export interface IJWT {
	sign(payload: JWTPayload): Promise<string>;
	verify(token: string): Promise<JWTPayload>;
	signDiagnosis(payload: DiagnosisJWT): Promise<string>;
	verifyDiagnosis(token: string): Promise<DiagnosisJWT>;
}
