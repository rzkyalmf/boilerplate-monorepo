import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { api } from "@/utils/api";
import { getServerHeaders } from "@/utils/serverAuth";

const getMeServer = async () => {
	const headers = await getServerHeaders();
	const res = await api.api.v1.me.get({ headers });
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
