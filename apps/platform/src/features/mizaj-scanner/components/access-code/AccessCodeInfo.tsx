import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const AccessCodeInfo = () => {
	return (
		<div className="w-full max-w-xl mx-auto space-y-6">
			<Card className="drop-shadow-md border-0">
				<CardHeader>
					<CardTitle className="text-lg font-semibold text-center">
						Informasi & Cara Kerja
					</CardTitle>
				</CardHeader>
				<CardContent>
					<Accordion type="single" collapsible className="w-full">
						<AccordionItem value="item-1">
							<AccordionTrigger>Apa itu Kode Akses?</AccordionTrigger>
							<AccordionContent>
								Kode akses adalah token unik yang digunakan untuk memberikan
								akses kepada orang lain (pasien/klien) agar dapat melakukan
								analisis mizaj secara gratis menggunakan kuota poin Anda.
							</AccordionContent>
						</AccordionItem>
						<AccordionItem value="item-2">
							<AccordionTrigger>Bagaimana cara kerjanya?</AccordionTrigger>
							<AccordionContent>
								<ol className="list-decimal pl-5 space-y-2">
									<li>
										Anda membuat kode dengan menentukan jumlah poin (kuota) yang
										ingin dialokasikan.
									</li>
									<li>
										Berikan kode tersebut kepada pasien atau orang yang ingin
										melakukan tes mizaj.
									</li>
									<li>
										Setiap kali kode digunakan untuk satu kali tes, poin pada
										kode tersebut akan berkurang 1.
									</li>
									<li>
										Jika poin pada kode habis, kode tersebut tidak dapat
										digunakan lagi kecuali Anda menambahkan poin baru (dengan
										membuat kode baru).
									</li>
								</ol>
							</AccordionContent>
						</AccordionItem>
						<AccordionItem value="item-3">
							<AccordionTrigger>Dari mana poin diambil?</AccordionTrigger>
							<AccordionContent>
								Poin yang dialokasikan ke dalam kode akses diambil dari saldo
								poin utama akun Anda. Pastikan Anda memiliki saldo poin yang
								cukup sebelum membuat kode akses.
							</AccordionContent>
						</AccordionItem>
					</Accordion>
				</CardContent>
			</Card>
		</div>
	);
};
