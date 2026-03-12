import { Button } from "@ithbi/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { MessageCircleQuestionMark } from "lucide-react";
import { useAdminWhatsappLink } from "@/features/content/api/use-admin-whatsapp-link";

export const Route = createFileRoute("/(dashboard)/_layout/(settings)/help/")({
	component: RouteComponent,
});

function RouteComponent() {
	const adminWhatsappLink = useAdminWhatsappLink(
		"Halo Admin, saya butuh bantuan terkait aplikasi platform ITHBI. Akun saya: [Email Anda]",
	);

	return (
		<div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-lg mx-auto">
			<div className="h-16 w-16 rounded-2xl bg-emerald-50 flex items-center justify-center mb-6">
				<MessageCircleQuestionMark className="h-8 w-8 text-emerald-600" />
			</div>

			<h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-2">
				Butuh Bantuan?
			</h1>
			<p className="text-gray-500 mb-8 leading-relaxed">
				Tim support kami siap membantu Anda menyelesaikan masalah teknis atau
				menjawab pertanyaan seputar aplikasi.
			</p>

			<Button
				size="lg"
				onClick={() => {
					window.open(adminWhatsappLink, "_blank");
				}}
			>
				Hubungi Admin via WhatsApp
			</Button>

			<p className="mt-8 text-xs text-gray-400">
				Respon cepat pada jam kerja (Senin - Sabtu, 08:00 - 17:00 WIB)
			</p>
		</div>
	);
}
