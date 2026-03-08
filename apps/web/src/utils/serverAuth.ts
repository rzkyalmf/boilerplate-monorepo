export const getServerCookie = async () => {
	const { getRequest } = await import("@tanstack/react-start/server");
	return getRequest()?.headers.get("cookie") || "";
};

export const getServerHeaders = async () => {
	const cookie = await getServerCookie();
	return { cookie };
};
