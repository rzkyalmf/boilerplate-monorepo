import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { api } from "@/utils/api";
import { getServerHeaders } from "@/utils/serverAuth";

const getDiagnosisSessionServer = async () => {
	const headers = await getServerHeaders();
	const res = await api.api.v1.public["free-diagnosis"].me.get({
		headers,
	});

	return res.status === 200 && res.data ? res.data : null;
};

export const protectDiagnosisPath = createServerFn({ method: "GET" }).handler(
	async () => {
		const session = await getDiagnosisSessionServer();

		if (!session) {
			throw redirect({ to: "/mizaj-scanner" });
		}
		return { isAuthorized: true, session };
	},
);

export const redirectIfDiagnosisAuthenticated = createServerFn({
	method: "GET",
}).handler(async () => {
	const session = await getDiagnosisSessionServer();
	if (session) {
		throw redirect({ to: "/mizaj-scanner/diagnosis" });
	}
	return { isAuthorized: false };
});
