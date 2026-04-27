import {
	FontBoldIcon,
	FontItalicIcon,
	UnderlineIcon,
} from "@radix-ui/react-icons";
import type { Editor } from "@tiptap/react";
import type { VariantProps } from "class-variance-authority";
import type * as React from "react";

import type { toggleVariants } from "@nukilansalaf/ui/toggle";

import type { FormatAction } from "../../types";
import { ToolbarSection } from "../toolbar-section";

type TextStyleAction = "bold" | "italic" | "underline";

interface TextStyle extends FormatAction {
	value: TextStyleAction;
}

const formatActions: TextStyle[] = [
	{
		value: "bold",
		label: "Bold",
		icon: <FontBoldIcon className="size-5" />,
		action: (editor) => editor.chain().focus().toggleBold().run(),
		isActive: (editor) => editor.isActive("bold"),
		canExecute: (editor) => editor.can().chain().focus().toggleBold().run(),
		shortcuts: ["mod", "B"],
	},
	{
		value: "italic",
		label: "Italic",
		icon: <FontItalicIcon className="size-5" />,
		action: (editor) => editor.chain().focus().toggleItalic().run(),
		isActive: (editor) => editor.isActive("italic"),
		canExecute: (editor) => editor.can().chain().focus().toggleItalic().run(),
		shortcuts: ["mod", "I"],
	},
	{
		value: "underline",
		label: "Underline",
		icon: <UnderlineIcon className="size-5" />,
		action: (editor) => editor.chain().focus().toggleUnderline().run(),
		isActive: (editor) => editor.isActive("underline"),
		canExecute: (editor) =>
			editor.can().chain().focus().toggleUnderline().run(),
		shortcuts: ["mod", "U"],
	},
];

interface SectionTwoProps extends VariantProps<typeof toggleVariants> {
	editor: Editor;
	activeActions?: TextStyleAction[];
	mainActionCount?: number;
}

export const SectionTwo: React.FC<SectionTwoProps> = ({
	editor,
	activeActions = formatActions.map((action) => action.value),
	mainActionCount = 3, // Mengubah default menjadi 3 agar semua tombol tampil
	size,
	variant,
}) => {
	return (
		<ToolbarSection
			editor={editor}
			actions={formatActions}
			activeActions={activeActions}
			mainActionCount={mainActionCount}
			size={size}
			variant={variant}
		/>
	);
};

SectionTwo.displayName = "SectionTwo";
export default SectionTwo;
