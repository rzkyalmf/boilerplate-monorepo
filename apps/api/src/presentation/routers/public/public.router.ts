import { Elysia } from "elysia";
import { affiliatePublicRouter } from "./affiliate-public.router.js";
import { diagnosisPublicRouter } from "./diagnosis-public.router.js";
import { ebookPublicRouter } from "./ebook-public.router.js";
import { freeDiagnosisAccessPublicRouter } from "./free-mizaj-access.router.js";

export const publicRouter = new Elysia({ prefix: "/v1/public" })
	.use(ebookPublicRouter)
	.use(affiliatePublicRouter)
	.use(freeDiagnosisAccessPublicRouter)
	.use(diagnosisPublicRouter);
