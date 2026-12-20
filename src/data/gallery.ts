/* The extra pictures of each product. They live in assets/gallery as <tile name>-1.webp, -2.webp and so on, so a
   picture belongs to the product (or the colour) whose main picture has that name.
   Orient, Crompton and some other fans use the makers' own photographs; the -5 pictures are the real cartons,
   photographed in the shop. The rest are studio views made from the product's main picture. */
import type { ImageMetadata } from 'astro';

const base = (path: string) => path.split('/').pop()!.replace(/\.\w+$/, '');
const tiles = import.meta.glob<ImageMetadata>('../assets/tiles/*.{jpg,png}', { eager: true, import: 'default' });
const shots = import.meta.glob<ImageMetadata>('../assets/gallery/*.webp', { eager: true, import: 'default' });

const nameOf = new Map(Object.entries(tiles).map(([path, img]) => [img.src, base(path)]));
const byName = new Map<string, ImageMetadata[]>();
for (const path of Object.keys(shots).sort()) {
  const name = base(path).replace(/-\d$/, '');
  byName.set(name, [...(byName.get(name) ?? []), shots[path]]);
}

/** The extra pictures for a main picture; two at least, as many more as are worth showing */
export const galleryOf = (main: ImageMetadata) => {
  const name = nameOf.get(main.src);
  const list = (name && byName.get(name)) || [];
  if (list.length < 2) throw new Error(`"${name}" has ${list.length + 1} pictures, it needs three`);
  return list;
};

const fromMaker = /^(polaris-|fan-crompton-|fan-orient-(?!rapid-air|ariel-blue))/;
/** True when the extra pictures are studio views and not the maker's photographs */
export const isStudio = (main: ImageMetadata) => !fromMaker.test(nameOf.get(main.src) ?? '');
