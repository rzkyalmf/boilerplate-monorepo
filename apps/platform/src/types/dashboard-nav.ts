import {
	Award,
	BookOpen,
	Brain,
	ChartColumn,
	Code2,
	FlaskConical,
	HelpCircle,
	History,
	Home,
	Leaf,
	Sparkles,
	Stethoscope,
	User2Icon,
} from "lucide-react";

export type NavItem = {
	to: string;
	label: string;
	icon: React.ComponentType<{ className?: string }>;
};

export type NavSection = {
	title: string;
	items: NavItem[];
};

export const navSections: NavSection[] = [
	{
		title: "Menu",
		items: [
			{
				to: "/",
				label: "Beranda",
				icon: Home,
			},
			{
				to: "/main-class",
				label: "Kelas Utama",
				icon: Sparkles,
			},
			{
				to: "/practicum-class",
				label: "Kelas Praktikum",
				icon: FlaskConical,
			},
			{
				to: "/additional-class",
				label: "Kelas Tambahan",
				icon: Brain,
			},
			{
				to: "/herbal-store",
				label: "Toko Herbal",
				icon: Leaf,
			},
			{
				to: "/ebook",
				label: "E-Book",
				icon: BookOpen,
			},
			{
				to: "/certificates",
				label: "Sertifikat",
				icon: Award,
			},
		],
	},
	{
		title: "Mizaj Scanner",
		items: [
			{
				to: "/mizaj-scanner",
				label: "Mizaj Scanner",
				icon: Stethoscope,
			},
			{
				to: "/history",
				label: "Riwayat Analisis",
				icon: History,
			},
			{
				to: "/access-code",
				label: "Kode Akses",
				icon: Code2,
			},
		],
	},
	{
		title: "Pengaturan",
		items: [
			{
				to: "/affiliate",
				label: "Affiliate",
				icon: ChartColumn,
			},
			{
				to: "/profile",
				label: "Profil",
				icon: User2Icon,
			},
			{
				to: "/help",
				label: "Pusat Bantuan",
				icon: HelpCircle,
			},
		],
	},
];
