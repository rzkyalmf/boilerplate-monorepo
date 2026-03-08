"use client";

import { useSetAtom } from "jotai";
import { Blocks, FileQuestion, MoreHorizontal } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { globalLoadingAtom } from "@/context/atom";
import type { Chapter } from "@/types/models/chapter";

interface Props {
	data: Chapter;
}

export const DropdownActions = ({ data }: Props) => {
	const setLoading = useSetAtom(globalLoadingAtom);

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="outline" size="icon">
					<MoreHorizontal className="w-4 h-4" />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-40">
				<DropdownMenuItem asChild>
					<Link
						href={`/kelas-intensif/lesson/${data.id}`}
						className="flex items-center w-full text-gray-500"
						onClick={() => {
							setLoading(true);
						}}
					>
						<Blocks className="w-4 h-4 mr-2" />
						Pelajaran
					</Link>
				</DropdownMenuItem>
				<DropdownMenuItem asChild>
					<Link
						href={`/kelas-intensif/question/${data.id}`}
						className="flex items-center w-full text-gray-500"
						onClick={() => {
							setLoading(true);
						}}
					>
						<FileQuestion className="w-4 h-4 mr-2" />
						Soal
					</Link>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
