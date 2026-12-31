import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

export const SOCIAL_IMAGE_WIDTH = 1200;
export const SOCIAL_IMAGE_HEIGHT = 630;
export const SOCIAL_IMAGE_FORMAT = 'jpeg';
export const SOCIAL_IMAGE_QUALITY = 80;

export type SocialImagePosition =
	| 'centre'
	| 'center'
	| 'top'
	| 'right top'
	| 'right'
	| 'right bottom'
	| 'bottom'
	| 'left bottom'
	| 'left'
	| 'left top'
	| 'north'
	| 'northeast'
	| 'east'
	| 'southeast'
	| 'south'
	| 'southwest'
	| 'west'
	| 'northwest'
	| 'entropy'
	| 'attention';

export interface SocialImageOptions {
	position?: SocialImagePosition;
	quality?: number;
}

const DEFAULT_SITE = 'https://laguntzafisioterapia.com/';

/**
 * Generates an optimized 1200x630 JPEG social preview asset at build time
 * using Astro's Sharp-backed `getImage` pipeline and returns its absolute URL.
 */
export async function getSocialImageUrl(
	src: ImageMetadata,
	site: URL | string | undefined = DEFAULT_SITE,
	options: SocialImageOptions = {}
): Promise<string> {
	const optimized = await getImage({
		src,
		width: SOCIAL_IMAGE_WIDTH,
		height: SOCIAL_IMAGE_HEIGHT,
		fit: 'cover',
		position: options.position ?? 'attention',
		format: SOCIAL_IMAGE_FORMAT,
		quality: options.quality ?? SOCIAL_IMAGE_QUALITY
	});

	return new URL(optimized.src, site ?? DEFAULT_SITE).toString();
}
