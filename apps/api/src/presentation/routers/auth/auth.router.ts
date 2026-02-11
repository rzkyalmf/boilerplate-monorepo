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
		async ({ body, set, cookie: { token } }) => {
			const result = await authServices.loginUser(body.email, body.password);

			token.set({
				value: result.token,
				httpOnly: true,
				path: "/",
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

	.get(
		"/me",
		async ({ cookie: { token }, set }) => {
			const value = token.value;

			if (!value) {
				throw new AutorizationError("Token not provided");
			}

			const user = await authServices.verifyAccessToken(value);

			set.status = 200;
			return {
				status: "success",
				message: "Token Valid",
				data: {
					id: user.id,
					name: user.name,
					email: user.email,
					phoneNumber: user.phoneNumber,
					avatarUrl: user.avatarUrl,
					role: user.role,
					points: user.points,
					affiliateStatus: user.affiliateStatus,
				},
			};
		},
		{
			cookie: t.Cookie({
				token: t.Optional(t.String()),
			}),
		},
	)

	.post(
		"/logout",
		async ({ cookie: { token }, set }) => {
			const getToken = token.value;

			if (!getToken) {
				throw new AutorizationError("Token not provided");
			}

			set.status = 204;
			await authServices.logout(getToken);

			token.remove();
		},
		{
			cookie: t.Cookie({
				token: t.Optional(t.String()),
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
