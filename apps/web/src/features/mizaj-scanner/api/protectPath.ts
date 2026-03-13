import { getServerHeaders } from "@ithbi/shared-utils";
import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { api } from "@/lib/api";

const getDiagnosisSessionServer = async () => {
	try {
		const headers = await getServerHeaders();
		const res = await api.api.v1.public["free-diagnosis"].me.get({
			headers,
		});

		// Check if response has error or status is not 200
		if (res.error || res.status !== 200) {
			console.error(
				"Diagnosis session check failed:",
				res.error,
				"Status:",
				res.status,
			);
			return null;
		}

		return res.data ? res.data : null;
	} catch (error) {
		console.error("Diagnosis session check exception:", error);
		return null;
	}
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
