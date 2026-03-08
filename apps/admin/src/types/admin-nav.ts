import {
	BookOpen,
	Brain,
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
				label: "Courses",
				to: "/courses",
				icon: Brain,
			},
			{
				label: "Mizaj Scanner",
				to: "/mizaj-scanner",
				icon: Stethoscope,
			},
			{
				label: "Ebook",
				to: "/ebook",
				icon: BookOpen,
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
