import slugifyModule from "slugify";

type SlugifyOptions = {
	lower?: boolean;
	remove?: RegExp;
	strict?: boolean;
};

const slugify =
	(
		slugifyModule as unknown as {
			default?: (value: string, options?: SlugifyOptions) => string;
		}
	).default ??
	(slugifyModule as unknown as (
		value: string,
		options?: SlugifyOptions,
	) => string);

export function generateSlug(value: string): string {
	return slugify(value, {
		lower: true,
		remove: /[*+~.()'"!:@]/g,
		strict: true,
	});
}
