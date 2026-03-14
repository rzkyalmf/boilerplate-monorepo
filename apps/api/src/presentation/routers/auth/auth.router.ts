import { Elysia, t } from "elysia";
import { authServices } from "../../../application/instance.js";
import { AutorizationError } from "../../../infrastructure/entity/errors.js";

export const authRouter = new Elysia({ prefix: "/v1" })
	.post(
		"/register",
		async ({ body, set }) => {
			const result = await authServices.registerUser(
				body.name,
				body.email,
				body.phoneNumber,
				body.password,
				body.referralCode || "",
			);

			set.status = 201;
			return {
				status: "success",
				message: "Registration Success",
				data: {
					token: result,
				},
			};
		},
		{
			body: t.Object({
				name: t.String({
					minLength: 3,
					maxLength: 25,
					error: "Nama harus memiliki 3-25 karakter",
				}),
				email: t.String({ format: "email", error: "Format email tidak valid" }),
				phoneNumber: t.String({
					minLength: 8,
					maxLength: 16,
					error: "Nomor telepon harus memiliki 8-16 angka",
				}),
				password: t.String({
					minLength: 8,
					error: "Password harus memiliki minimal 8 karakter",
				}),
				referralCode: t.Optional(t.String()),
			}),
		},
	)

	.post(
		"/verify",
		async ({ body, set }) => {
			const result = await authServices.verifyRegistration(
				body.token,
				body.code,
			);
			set.status = 200;
			return {
				status: "success",
				message: "Verification Success",
				data: {
					token: result.Logintoken,
				},
			};
		},
		{
			body: t.Object({
				token: t.String({
					minLength: 1,
					error: "Verification Error",
				}),
				code: t.String({
					minLength: 6,
					error: "Kode harus memiliki 6 karakter",
				}),
			}),
		},
	)

	.post(
		"/login",
		async ({ body, set, cookie: { token }, request }) => {
			const result = await authServices.loginUser(body.email, body.password);
			const origin = request.headers.get("origin");
			const isLocalhost =
				origin?.includes("localhost") || origin?.includes("127.0.0.1");

			token.set({
				value: result.token,
				httpOnly: true,
				path: "/",
				...(process.env.NODE_ENV === "production" && !isLocalhost
					? { domain: ".ithbi.com" }
					: {}),
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
			});

			set.status = 200;

			return {
				status: "success",
				message: "Login Success",
			};
		},
		{
			body: t.Object({
				email: t.String({ format: "email", error: "Format email tidak valid" }),
				password: t.String({
					minLength: 1,
					error: "Password tidak boleh kosong",
				}),
			}),
			cookie: t.Cookie({
				token: t.Optional(t.String()),
			}),
		},
	)

	.post(
		"/admin/login",
		async ({ body, set, cookie: { admin_token }, request }) => {
			const result = await authServices.loginUser(body.email, body.password);
			const origin = request.headers.get("origin");
			const isLocalhost =
				origin?.includes("localhost") || origin?.includes("127.0.0.1");

			if (result.role !== "ADMIN") {
				set.status = 403;
				return {
					status: "error",
					message: "Access Denied: Only admins can login here",
				};
			}

			admin_token.set({
				value: result.token,
				httpOnly: true,
				path: "/",
				...(process.env.NODE_ENV === "production" && !isLocalhost
					? { domain: ".ithbi.com" }
					: {}),
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
			});

			set.status = 200;

			return {
				status: "success",
				message: "Admin Login Success",
			};
		},
		{
			body: t.Object({
				email: t.String({ format: "email", error: "Format email tidak valid" }),
				password: t.String({
					minLength: 1,
					error: "Password tidak boleh kosong",
				}),
			}),
			cookie: t.Cookie({
				admin_token: t.Optional(t.String()),
			}),
		},
	)

	.get(
		"/me",
		async ({ cookie: { token }, set }) => {
			const value = token.value;

			if (!value) {
				throw new AutorizationError("Token not provided");
			}

			const profile = await authServices.getMeProfile(value);

			set.status = 200;

			return {
				status: "success",
				message: "Token Valid",
				data: {
					id: profile.user.id,
					name: profile.user.name,
					email: profile.user.email,
					phoneNumber: profile.user.phoneNumber,
					avatarUrl: profile.user.avatarUrl,
					role: profile.user.role,
					points: profile.user.points,
					affiliateStatus: profile.user.affiliateStatus,
					classCounts: profile.classCounts,
					ebookCount: profile.ebookCount,
					patientCount: profile.patientCount,
				},
			};
		},
		{
			cookie: t.Cookie({
				token: t.Optional(t.String()),
			}),
		},
	)

	.get(
		"/admin/me",
		async ({ cookie: { admin_token }, set }) => {
			const value = admin_token.value;

			if (!value) {
				throw new AutorizationError("Token not provided");
			}

			const summary = await authServices.getAdminSummary(value);
			if (!summary) {
				throw new AutorizationError("Admin summary not available");
			}

			set.status = 200;

			return {
				status: "success",
				message: "Admin summary retrieved",
				data: {
					id: summary.user.id,
					name: summary.user.name,
					email: summary.user.email,
					phoneNumber: summary.user.phoneNumber,
					avatarUrl: summary.user.avatarUrl,
					role: summary.user.role,
					stats: summary.stats,
				},
			};
		},
		{
			cookie: t.Cookie({
				admin_token: t.Optional(t.String()),
			}),
		},
	)

	.post(
		"/logout",
		async ({ cookie: { token }, set, request }) => {
			const getToken = token.value;
			const origin = request.headers.get("origin");
			const isLocalhost =
				origin?.includes("localhost") || origin?.includes("127.0.0.1");

			if (getToken) {
				await authServices.logout(getToken);
			}

			// @ts-expect-error - suppress linter error for remove with options
			token.remove({
				path: "/",
				...(process.env.NODE_ENV === "production" && !isLocalhost
					? { domain: ".ithbi.com" }
					: {}),
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
			});

			set.status = 200;
			return {
				status: "success",
				message: "Logout Success",
			};
		},
		{
			cookie: t.Cookie({
				token: t.Optional(t.String()),
			}),
		},
	)

	.post(
		"/admin/logout",
		async ({ cookie: { admin_token }, set, request }) => {
			const getToken = admin_token.value;
			const origin = request.headers.get("origin");
			const isLocalhost =
				origin?.includes("localhost") || origin?.includes("127.0.0.1");

			if (getToken) {
				await authServices.logout(getToken);
			}

			// @ts-expect-error - suppress linter error for remove with options
			admin_token.remove({
				path: "/",
				...(process.env.NODE_ENV === "production" && !isLocalhost
					? { domain: ".ithbi.com" }
					: {}),
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
			});

			set.status = 200;
			return {
				status: "success",
				message: "Admin Logout Success",
			};
		},
		{
			cookie: t.Cookie({
				admin_token: t.Optional(t.String()),
			}),
		},
	)

	.post(
		"/forgot-password",
		async ({ body, set }) => {
			const result = await authServices.forgotPassword(body.email);

			set.status = 200;
			return {
				status: "success",
				message: "Validation Success",
				data: {
					token: result,
				},
			};
		},
		{
			body: t.Object({
				email: t.String({ format: "email", error: "Format email tidak valid" }),
			}),
		},
	)

	.post(
		"/verify-forgot-password",
		async ({ body, set }) => {
			const result = await authServices.verifyForgotPassword(
				body.token,
				body.code,
			);
			set.status = 200;
			return {
				status: "success",
				message: "Verification Success",
				data: {
					token: result,
				},
			};
		},
		{
			body: t.Object({
				token: t.String({
					minLength: 1,
					error: "Verification Error",
				}),
				code: t.String({
					minLength: 6,
					error: "Kode harus memiliki 6 karakter",
				}),
			}),
		},
	)

	.post(
		"/reset-password",
		async ({ body, set }) => {
			await authServices.resetPassword(body.token, body.password);
			set.status = 200;
			return {
				status: "success",
				message: "Reset Password Success",
			};
		},
		{
			body: t.Object({
				token: t.String({
					minLength: 1,
					error: "Verification Error",
				}),
				password: t.String({
					minLength: 8,
					error: "Password harus memiliki minimal 8 karakter",
				}),
			}),
		},
	);
