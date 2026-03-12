import { useContentLink } from "./queries";

const FALLBACK_ADMIN_WHATSAPP = process.env.VITE_ADMIN_WHATSAPP;

export const useAdminWhatsappLink = (message: string) => {
	const { data: adminWhatsapp } = useContentLink("ADMIN_WHATSAPP");
	const adminWhatsappNumber = adminWhatsapp?.url || FALLBACK_ADMIN_WHATSAPP;
	return `https://wa.me/${adminWhatsappNumber}?text=${encodeURIComponent(
		message,
	)}`;
};
