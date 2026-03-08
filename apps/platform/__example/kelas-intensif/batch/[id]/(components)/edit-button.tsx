"use client";

import { useSetAtom } from "jotai";

import { Button } from "@/components/ui/button";
import { batchDetailAtom, openEditBatchAtom } from "@/context/atom";
import type { BatchPremiumClass } from "@/types/models/batch";

interface TriggerButtonProps {
	batchPremiumClass: BatchPremiumClass;
}

export const BatchEditButton = ({ batchPremiumClass }: TriggerButtonProps) => {
	const setOpen = useSetAtom(openEditBatchAtom);
	const setBatchDetail = useSetAtom(batchDetailAtom);

	return (
		<div>
			<Button
				onClick={() => {
					setBatchDetail(batchPremiumClass);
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
