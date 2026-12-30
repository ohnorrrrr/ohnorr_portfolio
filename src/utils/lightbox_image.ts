import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';

export async function getLightboxSrc(src: ImageMetadata): Promise<string> {
  const result = await getImage({
    src,
    format: 'webp',
    quality: 100,
    width: Math.min(src.width, 2560),
  });
  return result.src;
}
