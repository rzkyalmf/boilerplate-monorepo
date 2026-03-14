export const getServerCookie = async () => {
	const isServer = Boolean(
		(import.meta as { env?: { SSR?: boolean } }).env?.SSR,
	);
	if (!isServer) return "";
	const { getRequest } = await import("@tanstack/react-start/server");
	return getRequest()?.headers.get("cookie") || "";
};

export const getServerHeaders = async () => {
	const isServer = Boolean(
		(import.meta as { env?: { SSR?: boolean } }).env?.SSR,
	);
	if (!isServer) return {};
	const cookie = await getServerCookie();
	return { cookie };
};
