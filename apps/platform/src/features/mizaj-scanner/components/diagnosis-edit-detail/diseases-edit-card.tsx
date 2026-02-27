import { Check, ChevronsUpDown, Stethoscope, X } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import type { DiseaseData } from "../../api/queries";

interface DiseasesEditCardProps {
	diseases?: DiseaseData[];
	selectedDiseases: string[];
	onToggleDisease: (diseaseId: string) => void;
}

export const DiseasesEditCard = ({
	diseases,
	selectedDiseases,
	onToggleDisease,
}: DiseasesEditCardProps) => {
	const [isComboboxOpen, setIsComboboxOpen] = useState(false);

	return (
		<Card className="border">
			<CardHeader className="bg-muted/30 pb-4 border-b">
				<CardTitle className="flex items-center gap-2 text-base font-semibold">
					<Stethoscope className="w-4 h-4 text-red-600" />
					Penyakit Terkait
				</CardTitle>
			</CardHeader>
			<CardContent className="space-y-4 pt-6">
				{selectedDiseases.length === 0 ? (
					<div className="flex items-center justify-center text-sm text-muted-foreground">
						<span>Tidak ada penyakit terkait.</span>
						<Popover open={isComboboxOpen} onOpenChange={setIsComboboxOpen}>
							<PopoverTrigger asChild>
								<Button variant="link" className="pl-2">
									Tambah Penyakit
								</Button>
							</PopoverTrigger>
							<PopoverContent className="w-60 p-0">
								<Command>
									<CommandInput placeholder="Cari penyakit..." />
									<CommandList>
										<CommandEmpty>Tidak ada penyakit.</CommandEmpty>
										<CommandGroup>
											{diseases?.map((d) => (
												<CommandItem
													key={d.id}
													value={d.name}
													onSelect={() => onToggleDisease(d.id)}
												>
													<Check
														className={`mr-2 h-4 w-4 ${
															selectedDiseases.includes(d.id)
																? "opacity-100"
																: "opacity-0"
														}`}
													/>
													{d.name}
												</CommandItem>
											))}
										</CommandGroup>
									</CommandList>
								</Command>
							</PopoverContent>
						</Popover>
					</div>
				) : (
					<div className="space-y-2">
						<Popover open={isComboboxOpen} onOpenChange={setIsComboboxOpen}>
							<PopoverTrigger asChild>
								<Button
									variant="outline"
									role="combobox"
									className="w-full justify-between"
								>
									Tambah atau Hapus Penyakit...
									<ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
								</Button>
							</PopoverTrigger>
							<PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
								<Command>
									<CommandInput placeholder="Cari penyakit..." />
									<CommandList>
										<CommandEmpty>Tidak ada penyakit.</CommandEmpty>
										<CommandGroup>
											{diseases?.map((d) => (
												<CommandItem
													key={d.id}
													value={d.name}
													onSelect={() => onToggleDisease(d.id)}
												>
													<Check
														className={`mr-2 h-4 w-4 ${
															selectedDiseases.includes(d.id)
																? "opacity-100"
																: "opacity-0"
														}`}
													/>
													{d.name}
												</CommandItem>
											))}
										</CommandGroup>
									</CommandList>
								</Command>
							</PopoverContent>
						</Popover>
						<div className="flex flex-wrap gap-2 pt-2">
							{selectedDiseases.map((id) => {
								const disease = diseases?.find((d) => d.id === id);
								return disease ? (
									<Badge
										key={id}
										variant="secondary"
										className="flex items-center gap-1"
									>
										{disease.name}
										<button
											type="button"
											onClick={() => onToggleDisease(id)}
											className="rounded-full hover:bg-muted-foreground/20"
										>
											<X className="h-3 w-3" />
										</button>
									</Badge>
								) : null;
							})}
						</div>
					</div>
				)}
			</CardContent>
		</Card>
	);
};
