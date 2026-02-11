import slugify from "slugify";

export function generateSlug(value: string): string {
	// @ts-expect-error - slugify is callable due to esModuleInterop: true
	return slugify(value, {
		lower: true,
		remove: /[*+~.()'"!:@]/g,
		strict: true,
	});
}
