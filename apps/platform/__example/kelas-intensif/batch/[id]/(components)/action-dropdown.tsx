"use client";

import { useSetAtom } from "jotai";
import { ChartLine, MoreHorizontal } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { globalLoadingAtom } from "@/context/atom";
import type { BatchPremiumClass } from "@/types/models/batch";

interface Props {
	data: BatchPremiumClass;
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
						href={`/kelas-intensif/transaksi/${data.batchPremiumClassId}`}
						className="flex items-center w-full text-gray-500"
						onClick={() => {
							setLoading(true);
						}}
					>
						<ChartLine className="w-4 h-4 mr-2" />
						Detail Transaksi
					</Link>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
};
