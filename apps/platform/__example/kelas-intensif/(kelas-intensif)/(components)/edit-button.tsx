"use client";

import { useSetAtom } from "jotai";

import { Button } from "@/components/ui/button";
import { classDetailAtom, openEditClassAtom } from "@/context/atom";
import type { PremiumClass } from "@/types/models/premium-class";

interface TriggerButtonProps {
	data: PremiumClass;
}

export const PremiumClassEditButton = ({ data }: TriggerButtonProps) => {
	const setOpen = useSetAtom(openEditClassAtom);
	const setClassDetail = useSetAtom(classDetailAtom);

	return (
		<div>
			<Button
				onClick={() => {
					setClassDetail(data);
					setOpen(true);
				}}
				className="w-fit"
				size="sm"
				variant={"outline"}
			>
				Edit
			</Button>
		</div>
	);
};
