import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { api } from "@/utils/api";

/**
 * Fungsi internal untuk mengecek status auth di server.
 * Ini "modular" karena logic pemanggilan API hanya ada di satu tempat.
 */
const getMeServer = async () => {
	const { getRequest } = await import("@tanstack/react-start/server");
	const res = await api.api.v1.me.get({
		headers: {
			cookie: getRequest()?.headers.get("cookie") || "",
		},
	});
	return res.status === 200 && res.data?.data ? res.data.data : null;
};

export const protectPath = createServerFn({ method: "GET" }).handler(
	async () => {
		const user = await getMeServer();
		if (!user) {
			throw redirect({ to: "/login" });
		}
		return { isAuthorized: true };
	},
);

/**
 * redirectIfAuthenticated digunakan pada rute login/register.
 * Jika user sudah login, mereka akan langsung dilempar ke dashboard.
 */
export const redirectIfAuthenticated = createServerFn({
	method: "GET",
}).handler(async () => {
	const user = await getMeServer();
	if (user) {
		throw redirect({ to: "/" });
	}
	return { isAuthorized: false };
});
