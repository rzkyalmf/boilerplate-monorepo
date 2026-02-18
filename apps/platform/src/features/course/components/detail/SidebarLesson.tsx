import { Link } from "@tanstack/react-router";
import { CircleCheckBig, ShieldCheck } from "lucide-react";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import type { ChapterDetail } from "@/features/course/api/queries";

interface SidebarLessonProps {
	chapters: ChapterDetail[];
	classSlug: string;
	activeChapterSlug: string;
	activeLessonSlug: string;
	typeClass?: string;
	className?: string; // Add className prop for flexibility
	classLevel?: string; // Add classLevel prop
	basePath?: "main-class" | "practicum-class" | "additional-class";
}

export const SidebarLesson = ({
	chapters,
	classSlug,
	activeChapterSlug,
	activeLessonSlug,
	typeClass,
	className,
	classLevel,
	basePath: propBasePath,
}: SidebarLessonProps) => {
	const basePath =
		propBasePath ||
		(typeClass === "Praktikum"
			? "practicum-class"
			: typeClass === "Tambahan"
				? "additional-class"
				: "main-class");

	return (
		<div className="flex flex-col gap-4 sticky top-6">
			{className && (
				<div className="flex flex-col gap-1">
					<h3 className="text-lg font-semibold text-slate-900 leading-snug">
						{className}
					</h3>
					{classLevel && (
						<span className="inline-block self-start px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-100">
							{classLevel}
						</span>
					)}
				</div>
			)}
			<div className="lesson-sidebar-card">
				<Accordion
					className="lesson-accordion-root"
					type="single"
					collapsible
					defaultValue={activeChapterSlug}
				>
					{chapters.map((chapter, index) => {
						const chapterSlug =
							chapter.slug || `chapter-${index.toLocaleString()}`;

						const allWatched = chapter.lessons.every((l) => l.isWatched);

						return (
							<AccordionItem
								key={chapter.id}
								value={chapterSlug}
								className="lesson-accordion-item"
							>
								<AccordionTrigger className="lesson-accordion-trigger">
									<p className="lesson-chapter-title">{chapter.title}</p>
								</AccordionTrigger>
								<AccordionContent className="lesson-accordion-content">
									<ul className="lesson-list">
										{chapter.lessons.map((lesson) => {
											const isActive =
												lesson.slug === activeLessonSlug &&
												chapter.slug === activeChapterSlug;

											return (
												<li key={lesson.id}>
													<Link
														to={
															`/${basePath}/${classSlug}/${chapterSlug}/${lesson.slug}` as never
														}
														className={`lesson-item-link ${
															isActive ? "lesson-item-link-active" : ""
														}`}
													>
														<span className="lesson-item-title">
															{lesson.title}
														</span>
														<CircleCheckBig
															className={`lesson-item-icon ${
																lesson.isWatched
																	? "text-green-500"
																	: "text-gray-300"
															}`}
														/>
													</Link>
												</li>
											);
										})}

										{/* Tambahan: Link Ujian sebagai item list */}
										<li>
											{allWatched ? (
												<Link
													to={`/ujian/${classSlug}/${chapterSlug}` as never}
													className="lesson-item-exam"
												>
													<ShieldCheck className="w-4 h-4 text-green-500" />
													<span> {`Ujian Ke-${String(index + 1)}`}</span>
												</Link>
											) : (
												<div className="lesson-item-exam-disabled">
													<ShieldCheck className="w-4 h-4 text-gray-300" />
													<span> {`Ujian Ke-${String(index + 1)}`}</span>
												</div>
											)}
										</li>
									</ul>
								</AccordionContent>
							</AccordionItem>
						);
					})}
				</Accordion>
			</div>
		</div>
	);
};
