import {
	Award,
	BookOpen,
	Brain,
	FileText,
	LayoutGrid,
	Settings,
	Stethoscope,
	Users,
} from "lucide-react";

export type AdminNavItem = {
	label: string;
	to: string;
	icon: typeof LayoutGrid;
};

export type AdminNavSection = {
	title: string;
	items: AdminNavItem[];
};

export const adminNavSections: AdminNavSection[] = [
	{
		title: "Overview",
		items: [
			{
				label: "Dashboard",
				to: "/",
				icon: LayoutGrid,
			},
		],
	},
	{
		title: "Management",
		items: [
			{
				label: "Users",
				to: "/users",
				icon: Users,
			},
			{
				label: "Content",
				to: "/content",
				icon: FileText,
			},
			{
				label: "Courses",
				to: "/courses",
				icon: Brain,
			},
			{
				label: "Diagnosis",
				to: "/diagnosis",
				icon: Stethoscope,
			},
			{
				label: "Ebook",
				to: "/ebook",
				icon: BookOpen,
			},
			{
				label: "Sertifikat",
				to: "/certificates",
				icon: Award,
			},
		],
	},
	{
		title: "Settings",
		items: [
			{
				label: "Admin Settings",
				to: "/settings",
				icon: Settings,
			},
		],
	},
];
