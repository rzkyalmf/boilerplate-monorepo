"use client";

import { useSetAtom } from "jotai";
import {
	BookOpen,
	Layers3,
	MoreHorizontal,
	PersonStanding,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { globalLoadingAtom } from "@/context/atom";
import type { PremiumClass } from "@/types/models/premium-class";

interface Props {
	data: PremiumClass;
}

export const DropdownActions = ({ data }: Props) => {
	const setLoading = useSetAtom(globalLoadingAtom);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild className=" focus-visible:outline-none">
				<Button variant="outline" size="icon">
					<MoreHorizontal className="w-4 h-4" />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-40">
				<DropdownMenuItem asChild>
					<Link
						href={`/kelas-intensif/chapter/${data.id}`}
						className="flex items-center w-full text-gray-500"
						onClick={() => {
							setLoading(true);
						}}
					>
						<BookOpen className="w-4 h-4 mr-2" />
						Chapters
					</Link>
				</DropdownMenuItem>
				<DropdownMenuItem asChild>
					<Link
						href={`/kelas-intensif/batch/${data.id}`}
						className="flex items-center w-full text-gray-500"
						onClick={() => {
							setLoading(true);
						}}
					>
						<Layers3 className="w-4 h-4 mr-2" />
						Batches
					</Link>
				</DropdownMenuItem>
				<DropdownMenuItem asChild>
					<Link
						href={`/kelas-intensif/access/${data.id}`}
						className="flex items-center w-full text-gray-500"
						onClick={() => {
							setLoading(true);
						}}
					>
						<PersonStanding className="w-4 h-4 mr-2" />
						Request
					</Link>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
