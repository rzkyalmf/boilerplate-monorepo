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
		async ({ body, set, cookie: { token, admin_token }, headers }) => {
			const result = await authServices.loginUser(body.email, body.password);
			const origin = headers.origin || headers.referer || "";
			const isAdminDomain = origin.includes("admin.ithbi.com");

			// Jika login dari admin domain, user HARUS role ADMIN
			if (isAdminDomain && result.role !== "ADMIN") {
				set.status = 403;
				return {
					status: "error",
					message: "Access Denied: Only admins can login here",
				};
			}

			const cookieOptions = {
				httpOnly: true,
				path: "/",
				// Set domain to .ithbi.com to allow sharing across subdomains (app.ithbi.com, admin.ithbi.com)
				// Only skip this if running on localhost
				...(process.env.NODE_ENV === "production" ||
				!process.env.VITE_API_EDEN_URL?.includes("localhost")
					? { domain: ".ithbi.com" }
					: {}),
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax" as const,
			};

			if (isAdminDomain) {
				// Login dari admin.ithbi.com -> Set admin_token
				admin_token.set({
					value: result.token,
					...cookieOptions,
				});
			} else {
				// Login dari app.ithbi.com (atau lainnya) -> Set token biasa
				// Admin pun akan login sebagai user biasa jika lewat sini
				token.set({
					value: result.token,
					...cookieOptions,
				});
			}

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
				admin_token: t.Optional(t.String()),
			}),
		},
	)

	.get(
		"/me",
		async ({ cookie: { token, admin_token }, set }) => {
			const value = admin_token.value || token.value;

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
				admin_token: t.Optional(t.String()),
			}),
		},
	)

	.get(
		"/admin/me",
		async ({ cookie: { token, admin_token }, set }) => {
			const value = admin_token.value || token.value;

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
				token: t.Optional(t.String()),
				admin_token: t.Optional(t.String()),
			}),
		},
	)

	.post(
		"/logout",
		async ({ cookie: { token, admin_token }, set }) => {
			const getToken = admin_token.value || token.value;

			if (!getToken) {
				throw new AutorizationError("Token not provided");
			}

			await authServices.logout(getToken);

			const cookieOptions = {
				httpOnly: true,
				path: "/",
				// Set domain to .ithbi.com to allow sharing across subdomains (app.ithbi.com, admin.ithbi.com)
				// Only skip this if running on localhost
				...(process.env.NODE_ENV === "production" ||
				!process.env.VITE_API_EDEN_URL?.includes("localhost")
					? { domain: ".ithbi.com" }
					: {}),
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax" as const,
				maxAge: 0, // Expire immediately
			};

			token.set({
				value: "",
				...cookieOptions,
			});
			admin_token.set({
				value: "",
				...cookieOptions,
			});
			set.status = 204;
		},
		{
			cookie: t.Cookie({
				token: t.Optional(t.String()),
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
