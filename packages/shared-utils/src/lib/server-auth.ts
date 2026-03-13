export const getServerCookie = async () => {
	const isServer = Boolean(
		(import.meta as { env?: { SSR?: boolean } }).env?.SSR,
	);
	if (!isServer) return "";
	const moduleId = "@tanstack/react-start/server";
	const { getRequest } = await import(moduleId);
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
