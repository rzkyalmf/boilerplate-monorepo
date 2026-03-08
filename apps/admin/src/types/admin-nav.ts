import { BookOpen, LayoutGrid, Settings, Users } from "lucide-react";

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
