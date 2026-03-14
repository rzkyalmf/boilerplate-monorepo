import { getServerHeaders } from "@ithbi/shared-utils";
import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { api } from "@/lib/api";

const getMeServer = async () => {
	const headers = await getServerHeaders();
	// Gunakan endpoint admin/me untuk pengecekan session admin
	const res = await api.api.v1.admin.me.get({ headers });
	return res.status === 200 && res.data?.data ? res.data.data : null;
};

export const protectPath = createServerFn({ method: "GET" }).handler(
	async () => {
		const user = await getMeServer();

		if (!user || user.role !== "ADMIN") {
			throw redirect({ to: "/login" });
		}

		return { isAuthorized: true };
	},
);

export const redirectIfAuthenticated = createServerFn({
	method: "GET",
}).handler(async () => {
	const user = await getMeServer();
	if (user && user.role === "ADMIN") {
		throw redirect({ to: "/" });
	}
	return { isAuthorized: false };
});
