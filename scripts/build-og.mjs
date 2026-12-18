// Renders scripts/og-image.svg to public/og-image.png (1200x630), the preview image for LinkedIn and others.
// Run after editing the SVG: node scripts/build-og.mjs  (sharp comes with Astro)
import sharp from 'sharp';

await sharp('scripts/og-image.svg').png({ compressionLevel: 9 }).toFile('public/og-image.png');
console.log('public/og-image.png written');
