import { Link } from "@tanstack/react-router";
import { PlayCircle } from "lucide-react";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import type { ChapterDetail } from "../../api/queries";

interface ChapterAccordionProps {
	chapters: ChapterDetail[];
	classSlug: string;
	basePath?: "main-class" | "practicum-class" | "additional-class";
}

export function ChapterAccordion({
	chapters,
	classSlug,
	basePath = "main-class",
}: ChapterAccordionProps) {
	return (
		<Accordion
			type="single"
			collapsible
			className="space-y-4"
			defaultValue={chapters[0]?.id}
		>
			{chapters.map((chapter, index) => {
				const chapterSlug = chapter.slug || `chapter-${index}`;

				return (
					<AccordionItem
						key={chapter.id}
						value={chapter.id}
						className="border border-slate-200 rounded-lg bg-white overflow-hidden"
					>
						<AccordionTrigger className="px-4 py-4 bg-slate-50 hover:bg-slate-100 hover:no-underline">
							<div className="text-left">
								<h4 className="font-semibold text-slate-800">
									{chapter.title}

									{chapter.title}
								</h4>
								<p className="text-xs text-slate-500 mt-1 font-normal">
									{chapter.lessons.length} Pelajaran •{" "}
									{Math.round(chapter.totalDuration / 60)} Menit
								</p>
							</div>
						</AccordionTrigger>
						<AccordionContent className="p-0">
							<div className="divide-y divide-slate-100">
								{chapter.lessons.length === 0 ? (
									<div className="p-4 text-center text-sm text-slate-500">
										Belum ada pelajaran di chapter ini.
									</div>
								) : (
									chapter.lessons.map((lesson) => (
										<Link
											key={lesson.id}
											to={
												`/${basePath}/${classSlug}/${chapterSlug}/${lesson.slug}` as never
											}
											className="flex items-center gap-3 p-4 hover:bg-emerald-50 transition-colors w-full text-left relative z-10 cursor-pointer block"
										>
											<div className="flex-shrink-0">
												<PlayCircle className="w-5 h-5 text-emerald-600" />
											</div>
											<div className="flex-1 min-w-0">
												<p className="text-sm font-medium text-slate-700 group-hover:text-emerald-700 truncate">
													{lesson.title}
												</p>
												<p className="text-xs text-slate-500 mt-0.5">
													{Math.round(lesson.time / 60)} Menit
												</p>
											</div>
										</Link>
									))
								)}
							</div>
						</AccordionContent>
					</AccordionItem>
				);
			})}
		</Accordion>
	);
}
