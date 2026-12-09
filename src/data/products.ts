import type { ImageMetadata } from 'astro';
import deepRose from '../assets/tiles/deep-rosegold.png';
import deepBlack from '../assets/tiles/deep-black.png';
import deepWhite from '../assets/tiles/deep-white.png';
import linear from '../assets/tiles/linear.png';
import tilt from '../assets/tiles/tilt.png';
import cylinder from '../assets/tiles/cylinder.png';
import panel from '../assets/tiles/panel.png';
import strip from '../assets/tiles/strip.png';
import fan from '../assets/tiles/fan.png';

export type Category = 'Recessed' | 'Surface' | 'Panel & Strip' | 'Fans';

export interface Product {
  slug: string;
  code: string;
  /** Name sent to the showroom in the WhatsApp enquiry */
  sku: string;
  name: string;
  cat: Category;
  series?: string;
  short: string;
  body: string[];
  specs: [string, string][];
  /** Indicative price in rupees. Leave undefined for "on request". */
  price?: number;
  image: ImageMetadata;
  alt: string;
  reel?: string;
}

export const categories: Category[] = ['Recessed', 'Surface', 'Panel & Strip', 'Fans'];

export const products: Product[] = [
  {
    slug: 'deep-cob-12w-rose-gold', code: 'D12 Rose Gold', sku: 'Deep COB 12W, Rose Gold', name: 'Deep COB 12W, rose gold',
    cat: 'Recessed', series: 'Deep Series',
    short: 'Deep COB downlight, black body, rose gold reflector',
    body: [
      'A 12W recessed COB downlight with a black body and a rose gold reflector. The chip sits deep inside the reflector, which cuts glare.',
      'Die-cast aluminium body with spring clips. Fits a 3 inch cutout.',
    ],
    specs: [['Watts', '12W'], ['Lumens', 'Up to 1600'], ['Cutout', '3 inch'], ['Body', 'Die-cast aluminium'], ['Reflector', 'Rose gold'], ['Guarantee', '2 years']],
    price: 480, image: deepRose, alt: 'Two deep COB downlights with rose gold reflectors on a black plinth',
  },
  {
    slug: 'deep-cob-12w-gun-black', code: 'D12 Gun Black', sku: 'Deep COB 12W, Gun Black', name: 'Deep COB 12W, gun black',
    cat: 'Recessed', series: 'Deep Series',
    short: 'Deep COB downlight, black body, gun black reflector',
    body: [
      'A 12W recessed COB downlight with a black body and a gun black reflector. The chip sits deep inside the reflector, which cuts glare.',
      'Die-cast aluminium body with spring clips. Fits a 3 inch cutout.',
    ],
    specs: [['Watts', '12W'], ['Lumens', 'Up to 1600'], ['Cutout', '3 inch'], ['Body', 'Die-cast aluminium'], ['Reflector', 'Gun black'], ['Guarantee', '2 years']],
    price: 480, image: deepBlack, alt: 'Two deep COB downlights with gun black reflectors on a black plinth',
    reel: 'https://www.instagram.com/p/DgrG2YsT0sv',
  },
  {
    slug: 'deep-cob-18w-white', code: 'D18 White', sku: 'Deep COB 18W, White', name: 'Deep COB 18W, white',
    cat: 'Recessed', series: 'Deep Series',
    short: 'Deep COB downlight, white trim, silver reflector',
    body: [
      'An 18W recessed COB downlight with a white trim and a silver reflector. It gives up to 2350 lumens.',
      'Aluminium body with a finned heat sink.',
    ],
    specs: [['Watts', '18W'], ['Lumens', 'Up to 2350'], ['Body', 'Aluminium'], ['Trim', 'White']],
    image: deepWhite, alt: 'White deep COB downlight with silver reflector',
  },
  {
    slug: 'linear-10w-5-eye', code: 'L10 Linear', sku: 'Linear Light 10W, 5 Eye', name: 'Linear light 10W',
    cat: 'Recessed',
    short: 'Recessed linear spotlight with five lenses in a metal body',
    body: [
      'A 10W recessed linear light with five lenses in one black metal body.',
      'Used over counters, along corridors and in false ceilings. 1 year warranty.',
    ],
    specs: [['Watts', '10W'], ['Lenses', '5'], ['Body', 'Metal'], ['Warranty', '1 year']],
    price: 290, image: linear, alt: 'Black five-lens linear spotlight on a black plinth',
    reel: 'https://www.instagram.com/p/DgjXE4EIEdE',
  },
  {
    slug: 'tilt-spot-rose-gold', code: 'T1 Tilt Spot', sku: 'Tilt Spot, Rose Gold', name: 'Tilt spotlight',
    cat: 'Surface',
    short: 'Surface spotlight, swivel head, rose gold reflector',
    body: [
      'A surface-mounted spotlight with a head that swivels, so the light can be aimed at a wall, a shelf or a display.',
      'Black body with a rose gold reflector.',
    ],
    specs: [['Mount', 'Surface'], ['Head', 'Adjustable'], ['Reflector', 'Rose gold']],
    image: tilt, alt: 'Adjustable black surface spotlight with rose gold reflector',
  },
  {
    slug: 'cylinder-cob-12w', code: 'C12 Cylinder', sku: 'Cylinder COB 12W', name: 'Cylinder light 12W',
    cat: 'Surface',
    short: 'Surface cylinder COB for slab ceilings, no cutout needed',
    body: [
      'A 12W surface-mounted cylinder COB light. It fixes straight to a slab ceiling, so it needs no cutout and no false ceiling.',
      'Black body with a rose gold reflector. 2 year guarantee.',
    ],
    specs: [['Watts', '12W'], ['Mount', 'Surface'], ['Reflector', 'Rose gold'], ['Guarantee', '2 years']],
    price: 500, image: cylinder, alt: 'Two black cylinder lights with rose gold reflectors',
    reel: 'https://www.instagram.com/p/DgcExl0Be58',
  },
  {
    slug: 'slim-panel-18w', code: 'P18 Slim Panel', sku: 'Slim Panel 18W', name: 'LED panel 18W',
    cat: 'Panel & Strip',
    short: 'Round or square panel, 6 inch cutout, 2 year guarantee',
    body: [
      'An 18W slim LED panel for a 6 inch cutout, available round or square.',
      '2 year guarantee.',
    ],
    specs: [['Watts', '18W'], ['Cutout', '6 inch'], ['Shape', 'Round or square'], ['Guarantee', '2 years']],
    price: 150, image: panel, alt: 'Square and round slim LED panels',
    reel: 'https://www.instagram.com/p/DgUWud9hwHc',
  },
  {
    slug: 'led-strip-240', code: 'S240 Strip', sku: 'LED Strip 240 LED, 220V', name: 'LED strip, 240 LED',
    cat: 'Panel & Strip',
    short: '240 LED strip that runs straight off 220V, no driver',
    body: [
      'A 240 LED strip that runs directly on 220V. It needs no driver or adapter.',
      'Used in coves, on shelves and in false ceilings.',
    ],
    specs: [['Density', '240 LED'], ['Input', '220V direct'], ['Driver', 'Not required']],
    price: 450, image: strip, alt: 'Reel of dense LED strip glowing warm white',
    reel: 'https://www.instagram.com/reel/DcniAmAhIqP/',
  },
  {
    slug: 'bldc-underlight-fan-6-blade', code: 'F6 Underlight', sku: 'BLDC Underlight Fan, 6 Blade', name: 'BLDC fan, 6 blade',
    cat: 'Fans',
    short: 'Six-blade BLDC ceiling fan with a colour-changing underlight',
    body: [
      'A six-blade BLDC ceiling fan with an LED underlight that changes colour.',
      'The fan and the light are both controlled from the remote.',
    ],
    specs: [['Motor', 'BLDC'], ['Blades', '6'], ['Light', 'Colour-changing LED'], ['Control', 'Remote']],
    price: 4500, image: fan, alt: 'White six-blade ceiling fan with a glowing underlight',
    reel: 'https://www.instagram.com/p/DgeLLhdB_DJ',
  },
];

export const orderLink = (item?: string) =>
  `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(
    item ? `Hello Garg Electricals, please share price and availability for ${item}.` : 'Hello Garg Electricals, I would like to place an order.',
  )}`;

export const bySlug = (slug: string) => products.find((p) => p.slug === slug)!;
export const rupees = (n?: number) => (n ? `₹${n.toLocaleString('en-IN')}` : 'On request');

export const shop = {
  name: 'Garg Electricals',
  phone: '+917065540544',
  phoneDisplay: '70655 40544',
  whatsapp: '917065540544',
  street: 'A-56, Budh Vihar',
  city: 'Delhi',
  pin: '110086',
  instagram: 'https://www.instagram.com/gargelectricals',
  facebook: 'https://www.facebook.com/gargelectricals1999',
  maps: 'https://www.google.com/maps/search/?api=1&query=Garg+Electricals+A-56+Budh+Vihar+Delhi+110086',
};
