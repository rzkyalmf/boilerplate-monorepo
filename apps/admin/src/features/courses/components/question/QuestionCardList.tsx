import { Button } from "@ithbi/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@ithbi/ui/card";
import { CircleCheck } from "lucide-react";
import type { QuestionListItem } from "../../api/queries";

type QuestionCardListProps = {
	data: QuestionListItem[];
	onEdit: (item: QuestionListItem) => void;
	onDelete: (item: QuestionListItem) => void;
};

export function QuestionCardList({
	data,
	onEdit,
	onDelete,
}: QuestionCardListProps) {
	return (
		<div className="grid grid-cols-1 gap-4 px-4 sm:grid-cols-2">
			{data.map((item, index) => (
				<Card key={item.id} className="mx-auto w-full max-w-[520px]">
					<CardHeader>
						<CardTitle className="text-base font-semibold text-gray-800">
							Soal #{index + 1}
						</CardTitle>
					</CardHeader>

					<CardContent className="space-y-3 text-sm text-gray-700">
						<p className="leading-relaxed">{item.text}</p>

						<div className="space-y-2">
							{("choices" in item ? item.choices : [])
								.slice(0, 4)
								.map((choice, choiceIndex) => (
									<div
										key={choice.id}
										className={[
											"flex items-start gap-3 rounded-md border px-3 py-2",
											choice.isCorrect
												? "border-emerald-200 bg-emerald-50"
												: "border-gray-100",
										].join(" ")}
									>
										<span className="font-medium text-gray-700">
											{String.fromCharCode(65 + choiceIndex)}.
										</span>
										<div className="flex-1 text-left">{choice.text}</div>
										{choice.isCorrect && (
											<CircleCheck className="h-4 w-4 text-emerald-500" />
										)}
									</div>
								))}
						</div>
					</CardContent>

					<CardFooter className="justify-end gap-2">
						<Button size="sm" variant="outline" onClick={() => onEdit(item)}>
							Edit
						</Button>
						<Button size="sm" variant="outline" onClick={() => onDelete(item)}>
							Hapus
						</Button>
					</CardFooter>
				</Card>
			))}
		</div>
	);
}
