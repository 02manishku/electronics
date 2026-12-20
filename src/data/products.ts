import type { ImageMetadata } from 'astro';
import { range } from './range';
import { december } from './december';
import { evening } from './evening';
import deepRose from '../assets/tiles/deep-rosegold.jpg';
import deepBlack from '../assets/tiles/deep-black.jpg';
import deepWhite from '../assets/tiles/deep-white.jpg';
import linear from '../assets/tiles/linear.png';
import tilt from '../assets/tiles/lakzen-tilt-spot.jpg';
import cylinder from '../assets/tiles/cylinder.png';
import strip from '../assets/tiles/strip.png';
import fan from '../assets/tiles/fan.png';
import fanSilver from '../assets/tiles/fan-silver.png';
import fanGold from '../assets/tiles/fan-gold.png';
import fanBrown from '../assets/tiles/fan-brown.png';
import flood60 from '../assets/tiles/lakzen-flood-60.png';
import flood120 from '../assets/tiles/lakzen-flood-120.png';
import hexa from '../assets/tiles/hexa-whitegold.jpg';
import hexaWhiteBlack from '../assets/tiles/hexa-whiteblack.jpg';
import hexaWhite from '../assets/tiles/hexa-white.jpg';
import hexaBlackRose from '../assets/tiles/hexa-blackrose.jpg';
import hexaBlack from '../assets/tiles/hexa-black.jpg';
import wire from '../assets/tiles/lakzen-wire.png';
import gCare from '../assets/tiles/geyser-crompton-care.png';
import gDlx from '../assets/tiles/geyser-crompton-dlx.png';
import gAcenza from '../assets/tiles/geyser-crompton-acenza.png';
import gVguard from '../assets/tiles/geyser-vguard.png';
import gHindware from '../assets/tiles/geyser-hindware.png';
import gVoleno from '../assets/tiles/geyser-venus-voleno.png';
import gPexon from '../assets/tiles/geyser-venus-pexon.png';
import gHavells from '../assets/tiles/geyser-havells.png';
import gEcoV from '../assets/tiles/geyser-ecolink-v.png';
import gEcoH from '../assets/tiles/geyser-ecolink-h.png';
import gShirley from '../assets/tiles/geyser-rs-shirley.png';

export type Category = 'Recessed' | 'Surface' | 'Panels' | 'Track & Spot' | 'Wall lights' | 'Strips & Ropes' | 'Outdoor' | 'Wires & Power' | 'Fans' | 'Chimneys' | 'Water heaters';

/** A version of the same product with its own price, e.g. single colour or 3 in 1. The first is the default. */
export interface Option { id: string; name: string; price: number; mrp?: number }

export interface Colour {
  /** short id used in the page address, e.g. "silver" */
  id: string;
  name: string;
  /** the swatch colour shown on the button */
  swatch: string;
  image: ImageMetadata;
  alt: string;
}

export interface Product {
  slug: string;
  /** The maker, shown before the item name everywhere. Leave out when it is not known for certain. */
  brand?: string;
  /** The item name without the brand */
  name: string;
  cat: Category;
  series?: string;
  short: string;
  body: string[];
  specs: [string, string][];
  /** The shop's own selling price in rupees, as posted by the shop. Leave out for "on request". */
  price?: number;
  /** The manufacturer's MRP in rupees, from the maker or a marketplace listing (see mrpSource). */
  mrp?: number;
  /** `price` is what the model sells for online, not yet the shop's own rate; shown as such */
  online?: boolean;
  /** With `online`: the price is the middle of what similar products sell for, not this exact one */
  approx?: boolean;
  /** Where the MRP was read, so it can be checked */
  mrpSource?: string;
  image: ImageMetadata;
  alt: string;
  reel?: string;
  /** Colour choices; the first one is the default and uses `image` */
  colours?: Colour[];
  /** Versions with their own price; the first one matches `price` and `mrp` */
  options?: Option[];
  /** The picture shows the kind of product, not this exact one (the shop has not sent a photo yet) */
  reference?: boolean;
}

/* The order the categories appear in on the filters */
export const categories: Category[] = ['Recessed', 'Surface', 'Panels', 'Track & Spot', 'Wall lights', 'Strips & Ropes', 'Outdoor', 'Wires & Power', 'Fans', 'Chimneys', 'Water heaters'];

const first: Product[] = [
  {
    slug: 'deep-cob-12w-rose-gold', name: 'Deep COB 12W, rose gold',
    cat: 'Recessed', series: 'Deep Series',
    short: 'Deep COB downlight, black body, rose gold reflector',
    body: [
      'A 12W recessed COB downlight with a black body and a rose gold reflector. The chip sits deep inside the reflector, which cuts glare.',
      'Die-cast aluminium body with spring clips. Fits a 3 inch cutout.',
    ],
    specs: [['Watts', '12W'], ['Lumens', 'Up to 1600'], ['Cutout', '3 inch'], ['Body', 'Die-cast aluminium'], ['Reflector', 'Rose gold'], ['Guarantee', '2 years']],
    price: 480, image: deepRose, alt: 'Two deep COB downlights with rose gold reflectors',
  },
  {
    slug: 'deep-cob-12w-gun-black', brand: 'Orient', name: 'Deep COB 12W, gun black',
    cat: 'Recessed', series: 'Deep Series',
    short: 'Deep COB downlight, black body, gun black reflector',
    body: [
      'A 12W recessed COB downlight with a black body and a gun black reflector. The chip sits deep inside the reflector, which cuts glare.',
      'Die-cast aluminium body with spring clips. Fits a 3 inch cutout.',
    ],
    specs: [['Watts', '12W'], ['Lumens', 'Up to 1600'], ['Cutout', '3 inch'], ['Body', 'Die-cast aluminium'], ['Reflector', 'Gun black'], ['Guarantee', '2 years']],
    price: 480, mrp: 1750, mrpSource: 'orientelectric.com, Prism Deep COB LED Downlighter 12W',
    image: deepBlack, alt: 'Two deep COB downlights with gun black reflectors',
    reel: 'https://www.instagram.com/p/DgrG2YsT0sv',
  },
  {
    slug: 'deep-cob-18w-white', name: 'Deep COB 18W, white',
    cat: 'Recessed', series: 'Deep Series',
    short: 'Deep COB downlight, white trim, silver reflector',
    body: [
      'An 18W recessed COB downlight with a white trim and a silver reflector. It gives up to 2350 lumens.',
      'Aluminium body with a finned heat sink.',
    ],
    specs: [['Watts', '18W'], ['Lumens', 'Up to 2350'], ['Body', 'Aluminium'], ['Trim', 'White']],
    price: 670,   // adopted by the shop as its own price, 20 Dec 2026
    image: deepWhite, alt: 'White deep COB downlight with silver reflector',
  },
  {
    slug: 'linear-10w-5-eye', brand: 'Nueon', name: 'Linear light 10W',
    cat: 'Recessed',
    short: 'Recessed linear spotlight with five lenses in a metal body',
    body: [
      'A 10W recessed linear light with five lenses in one black metal body.',
      'Used over counters, along corridors and in false ceilings. 1 year warranty.',
    ],
    specs: [['Watts', '10W'], ['Lenses', '5'], ['Body', 'Metal'], ['Warranty', '1 year']],
    price: 290, image: linear, alt: 'Black five-lens linear spotlight',
    reel: 'https://www.instagram.com/p/DgjXE4EIEdE',
  },
  {
    slug: 'lakzen-hexa-led-spot', brand: 'Lakzen', name: 'Hexa spot light 9W',
    cat: 'Recessed',
    short: 'Round 9W recessed spot, five finishes, 2 year guarantee',
    body: [
      'A 9W recessed LED spot light with the lens set deep in a faceted reflector. It fits a 3 inch cutout and a concealed box.',
      'Five finishes. 2 year guarantee.',
    ],
    specs: [['Watts', '9W'], ['Cutout', '3 inch'], ['Finishes', '5'], ['Guarantee', '2 years']],
    price: 110,   // the shop's reel Dg36tDBBxt7
    mrp: 220, mrpSource: "the shop's own MRP for its house brand, 20 Dec 2026",
    image: hexa, alt: 'Lakzen Hexa spot light, white with a gold reflector',
    colours: [
      { id: 'white-gold', name: 'White and gold', swatch: '#c99a3f', image: hexa, alt: 'Lakzen Hexa spot light, white with a gold reflector' },
      { id: 'white-black', name: 'White and black', swatch: '#7c7d80', image: hexaWhiteBlack, alt: 'Lakzen Hexa spot light, white with a black reflector' },
      { id: 'white', name: 'White', swatch: '#f5f5f3', image: hexaWhite, alt: 'Lakzen Hexa spot light, all white' },
      { id: 'black-rose-gold', name: 'Black and rose gold', swatch: '#b06a44', image: hexaBlackRose, alt: 'Lakzen Hexa spot light, black with a rose gold reflector' },
      { id: 'black', name: 'Black', swatch: '#1c1d20', image: hexaBlack, alt: 'Lakzen Hexa spot light, all black' },
    ],
  },
  {
    slug: 'tilt-spot-rose-gold', brand: 'Lakzen', name: 'Tilt cylinder light 20W',
    cat: 'Surface',
    short: 'Surface cylinder, swivel head, rose gold reflector',
    body: [
      'A 20W surface-mounted cylinder light with a head that swivels, so the light can be aimed at a wall, a shelf or a display.',
      'Black body with a rose gold reflector.',
    ],
    specs: [['Watts', '20W'], ['Mount', 'Surface'], ['Head', 'Adjustable'], ['Reflector', 'Rose gold']],
    price: 890,   // adopted by the shop as its own price, 20 Dec 2026
    mrp: 1780, mrpSource: "the shop's own MRP for its house brand, 20 Dec 2026",
    image: tilt, alt: 'Adjustable black surface spotlight with rose gold reflector',
  },
  {
    slug: 'cylinder-cob-12w', brand: 'Hope', name: 'Cylinder light 12W',
    cat: 'Surface',
    short: 'Surface cylinder COB for slab ceilings, no cutout needed',
    body: [
      'A 12W surface-mounted cylinder COB light. It fixes straight to a slab ceiling, so it needs no cutout and no false ceiling.',
      '2 year guarantee.',
    ],
    specs: [['Watts', '12W'], ['Mount', 'Surface'], ['Reflector', 'Rose gold'], ['Guarantee', '2 years']],
    price: 500, image: cylinder, alt: 'Two black cylinder lights with rose gold reflectors',
    reel: 'https://www.instagram.com/p/DgcExl0Be58',
  },
  {
    slug: 'led-strip-240', brand: 'Light On', name: 'LED strip 220V, 240 LED, 10 m',
    cat: 'Strips & Ropes',
    short: '240 LED strip that runs straight off 220V, no driver',
    body: [
      'A 240 LED strip that runs directly on 220V. It needs no driver or adapter.',
      'Used in coves, on shelves and in false ceilings.',
    ],
    specs: [['Density', '240 LED'], ['Length', '10 m'], ['Input', '220V direct'], ['Driver', 'Not required']],
    price: 450, mrp: 900, image: strip, alt: 'Reel of dense LED strip glowing warm white',
    reel: 'https://www.instagram.com/reel/DcniAmAhIqP/',
  },
  {
    slug: 'lakzen-floodlight-60w', brand: 'Lakzen', name: 'Slim flood light 60W',
    cat: 'Outdoor',
    short: 'IP66 LED floodlight in a die-cast frame, for walls, signs and yards',
    body: [
      'A 60W LED floodlight with an IP66 rating, so rain and dust stay out.',
      'Die-cast frame with a clear front glass and an adjustable mounting bracket.',
    ],
    specs: [['Watts', '60W'], ['Rating', 'IP66'], ['Body', 'Die-cast'], ['Mount', 'Adjustable bracket']],
    mrp: 850, price: 425, image: flood60, alt: 'Lakzen 60W IP66 LED floodlight',
  },
  {
    slug: 'lakzen-floodlight-120w', brand: 'Lakzen', name: 'Slim flood light 120W',
    cat: 'Outdoor',
    short: 'High-output IP66 LED floodlight for large yards, parking and facades',
    body: [
      'A 120W LED floodlight with an IP66 rating, for large open areas.',
      'Die-cast frame with a clear front glass and an adjustable mounting bracket.',
    ],
    specs: [['Watts', '120W'], ['Rating', 'IP66'], ['Body', 'Die-cast'], ['Mount', 'Adjustable bracket']],
    mrp: 1400, price: 700, image: flood120, alt: 'Lakzen 120W IP66 LED floodlight',
  },
  {
    slug: 'lakzen-wire-1-5-sqmm-90m', brand: 'Lakzen', name: 'Wire 1.5 sq mm, 90 m',
    cat: 'Wires & Power',
    short: '100% copper house wire, flame retardant, 1100 V, 90 metre coil',
    body: [
      'PVC insulated multistrand wire, 1.5 sq mm, in a 90 metre coil. 100% electrolytic grade copper.',
      'Flame retardant and lead free, rated 1100 volts. ISI marked to IS:694. For house wiring, buildings, appliances and panels.',
    ],
    specs: [['Size', '1.5 sq mm'], ['Length', '90 m'], ['Conductor', '100% copper'], ['Voltage', '1100 V'], ['Standard', 'IS:694']],
    mrp: 3840, price: 1865, image: wire, alt: 'Lakzen 1.5 sq mm wire box with a coil of red wire',
  },
  {
    slug: 'bldc-underlight-fan-6-blade', brand: 'Breezalit', name: 'BLDC fan, 6 blade',
    cat: 'Fans',
    short: 'Six-blade BLDC ceiling fan with a colour-changing underlight, in four finishes',
    body: [
      'A six-blade BLDC ceiling fan with an LED underlight that changes colour.',
      'The fan and the light are both controlled from the remote. Available in white, silver, champagne gold and dark brown.',
    ],
    specs: [['Motor', 'BLDC'], ['Blades', '6'], ['Light', 'Colour-changing LED'], ['Control', 'Remote'], ['Finishes', '4']],
    price: 4500, image: fan, alt: 'White six-blade ceiling fan with rose gold trim and a glowing underlight',
    reel: 'https://www.instagram.com/p/DgeLLhdB_DJ',
    colours: [
      { id: 'white', name: 'White', swatch: '#f4f2ee', image: fan, alt: 'White six-blade ceiling fan with rose gold trim and a glowing underlight' },
      { id: 'silver', name: 'Silver', swatch: '#b9bcc0', image: fanSilver, alt: 'Silver six-blade ceiling fan with chrome trim and a glowing underlight' },
      { id: 'gold', name: 'Champagne gold', swatch: '#d8c99a', image: fanGold, alt: 'Champagne gold six-blade ceiling fan with chrome trim and a glowing underlight' },
      { id: 'brown', name: 'Dark brown', swatch: '#3b2a24', image: fanBrown, alt: 'Dark brown six-blade ceiling fan with rose gold trim and a glowing underlight' },
    ],
  },

  /* Water heaters: the 15 and 25 litre prices are the shop's own, from its handwritten list of 20 December 2026
     (kept in "new changes/raghav-20dec-3"). MRPs are from the makers' sites or their marketplace listings. The
     Havells is the only one the list leaves out, so it keeps the price it sells for online. */
  {
    slug: 'crompton-solarium-care', brand: 'Crompton', name: 'Solarium Care geyser',
    cat: 'Water heaters',
    short: '5 star storage geyser with bath modes and a glassline tank',
    body: ['A 5 star rated storage water heater with a 2000W element and a glassline coated tank.', 'In stock in 15 and 25 litres.'],
    specs: [['Capacity', '15 L, 25 L'], ['Rating', '5 star'], ['Wattage', '2000W'], ['Tank', 'Glassline coated']],
    mrp: 13500, price: 8500, mrpSource: 'crompton.co.in',
    options: [{ id: '15l', name: '15 litre', price: 8500, mrp: 13500 }, { id: '25l', name: '25 litre', price: 9500, mrp: 14800 }],
    image: gCare, alt: 'Crompton Solarium Care storage geyser',
  },
  {
    slug: 'crompton-solarium-dlx', brand: 'Crompton', name: 'Solarium DLX geyser',
    cat: 'Water heaters',
    short: 'Storage geyser with a glossy black front and a display',
    body: ['A storage water heater with a glossy black front panel and a temperature display. In stock in 15 and 25 litres.'],
    specs: [['Capacity', '15 L, 25 L'], ['Type', 'Storage']],
    mrp: 14300, price: 7500, mrpSource: 'crompton.co.in',
    options: [{ id: '15l', name: '15 litre', price: 7500, mrp: 14300 }, { id: '25l', name: '25 litre', price: 8500, mrp: 16300 }],
    image: gDlx, alt: 'Crompton Solarium DLX storage geyser',
  },
  {
    slug: 'crompton-acenza-plus', brand: 'Crompton', name: 'Acenza Plus geyser',
    cat: 'Water heaters',
    short: 'Vertical 5 star storage geyser with a glassline tank',
    body: ['A vertical 5 star rated storage water heater with a glassline coated tank and a copper heating element.', 'In stock in 15 and 25 litres.'],
    specs: [['Capacity', '15 L, 25 L'], ['Rating', '5 star'], ['Tank', 'Glassline coated'], ['Tank warranty', '7 years']],
    mrp: 9999, price: 5700, mrpSource: '15 L Flipkart ASWH-6115; 25 L crompton.co.in',
    options: [{ id: '15l', name: '15 litre', price: 5700, mrp: 9999 }, { id: '25l', name: '25 litre', price: 6500, mrp: 12700 }],
    image: gAcenza, alt: 'Crompton Acenza Plus vertical storage geyser',
  },
  {
    slug: 'vguard-luxecube', brand: 'V-Guard', name: 'Luxecube geyser',
    cat: 'Water heaters',
    short: '5 star storage geyser with thermocline technology',
    body: ['A 5 star rated storage water heater with V-Guard\'s thermocline technology for more hot water from the same tank. In stock in 15 and 25 litres.'],
    specs: [['Capacity', '15 L, 25 L'], ['Rating', '5 star'], ['Type', 'Storage']],
    mrp: 18000, price: 9500, mrpSource: 'Flipkart, V-Guard Luxecube 15 L and 25 L',
    options: [{ id: '15l', name: '15 litre', price: 9500, mrp: 18000 }, { id: '25l', name: '25 litre', price: 11000, mrp: 20000 }],
    image: gVguard, alt: 'V-Guard Luxecube storage geyser',
  },
  {
    slug: 'hindware-atlantic-alivio', brand: 'Hindware Atlantic', name: 'Alivio geyser',
    cat: 'Water heaters',
    short: '5 star storage geyser with a titanium shielded tank',
    body: ['A 5 star rated storage water heater with a 2kW element, 8 bar pressure and a titanium core shield tank.', 'In stock in 15 and 25 litres.'],
    specs: [['Capacity', '15 L, 25 L'], ['Rating', '5 star'], ['Wattage', '2 kW'], ['Pressure', '8 bar']],
    mrp: 18990, price: 7000, mrpSource: 'pricehistory.app, Alivio 15 L; no MRP found for 25 L',
    options: [{ id: '15l', name: '15 litre', price: 7000, mrp: 18990 }, { id: '25l', name: '25 litre', price: 7500 }],
    image: gHindware, alt: 'Hindware Atlantic Alivio storage geyser',
  },
  {
    slug: 'venus-voleno', brand: 'Venus', name: 'Voleno geyser',
    cat: 'Water heaters',
    short: 'Vertical storage geyser with a floral front',
    body: ['A vertical storage water heater with a bronze floral design. In stock in 15 and 25 litres.'],
    specs: [['Capacity', '15 L, 25 L'], ['Type', 'Storage']],
    mrp: 9870, price: 6000, mrpSource: '15 L Flipkart (15VL); 25 L Amazon B09DG9FC63',
    options: [{ id: '15l', name: '15 litre', price: 6000, mrp: 9870 }, { id: '25l', name: '25 litre', price: 6500, mrp: 10020 }],
    image: gVoleno, alt: 'Venus Voleno vertical storage geyser',
  },
  {
    slug: 'venus-pexon', brand: 'Venus', name: 'Pexon geyser',
    cat: 'Water heaters',
    short: 'Storage geyser with a Permacoat tank for hard water',
    body: ['A storage water heater with a 2000W element, a Permacoat inner tank for hard water and a multi-safety system. In stock in 15 and 25 litres.'],
    specs: [['Capacity', '15 L, 25 L'], ['Wattage', '2000W'], ['Tank', 'Permacoat']],
    mrp: 13200, price: 5700, mrpSource: 'Flipkart, Venus Pexon 15PX and 25PX',
    options: [{ id: '15l', name: '15 litre', price: 5700, mrp: 13200 }, { id: '25l', name: '25 litre', price: 6300, mrp: 14400 }],
    image: gPexon, alt: 'Venus Pexon vertical storage geyser',
  },
  {
    slug: 'havells-storage-geyser', brand: 'Havells', name: 'Storage geyser for hard water',
    cat: 'Water heaters',
    short: 'Vertical storage geyser engineered for hard water',
    body: ['A vertical storage water heater engineered for hard water. Price and MRP are for the 15 litre Monza Pro.'],
    specs: [['Capacity', '15 L'], ['Type', 'Storage'], ['Made for', 'Hard water']],
    mrp: 13890, price: 6790, online: true, mrpSource: 'Flipkart and Amazon B0FBLW9WD7, Havells Monza Pro 15 L',
    image: gHavells, alt: 'Havells vertical storage geyser engineered for hard water',
  },
  {
    slug: 'ecolink-digital-geyser-vertical', brand: 'EcoLink', name: 'ThermoVault geyser',
    cat: 'Water heaters',
    short: 'Vertical geyser with a digital touch panel',
    body: ['A storage water heater with a digital temperature display and touch control. The glass-lined tank has a 10 year warranty.', 'In stock in 15 and 25 litres.'],
    specs: [['Capacity', '15 L, 25 L'], ['Control', 'Digital touch'], ['Tank', 'Glass-lined'], ['Tank warranty', '10 years']],
    mrp: 14999, price: 7500, mrpSource: 'ecolinklighting.in, ThermoVault',
    options: [{ id: '15l', name: '15 litre', price: 7500, mrp: 14999 }, { id: '25l', name: '25 litre', price: 8700, mrp: 15999 }],
    image: gEcoV, alt: 'EcoLink ThermoVault vertical storage geyser',
  },
  {
    slug: 'ecolink-digital-geyser-square', brand: 'EcoLink', name: 'ThermoQuad geyser',
    cat: 'Water heaters',
    short: 'Square geyser with a digital touch panel',
    body: ['A square storage water heater with a digital temperature display and touch control. In stock in 15 and 25 litres.'],
    specs: [['Capacity', '15 L, 25 L'], ['Control', 'Digital touch'], ['Type', 'Storage']],
    mrp: 18999, price: 9300, mrpSource: 'ecolinklighting.in, ThermoQuad',
    options: [{ id: '15l', name: '15 litre', price: 9300, mrp: 18999 }, { id: '25l', name: '25 litre', price: 10500, mrp: 20999 }],
    image: gEcoH, alt: 'EcoLink ThermoQuad square storage geyser',
  },
  {
    slug: 'rs-shirley-storage-geyser', brand: 'RS Shirley', name: 'Storage geyser',
    cat: 'Water heaters',
    short: 'Vertical storage geyser with a floral front',
    body: ['A vertical storage water heater with a red floral design. In stock in 15 and 25 litres.'],
    specs: [['Capacity', '15 L, 25 L'], ['Type', 'Storage']],
    price: 3200, options: [{ id: '15l', name: '15 litre', price: 3200 }, { id: '25l', name: '25 litre', price: 3400 }],
    image: gShirley, alt: 'RS Shirley vertical storage geyser',
  },
];

/* Lakzen first in each category, then the rest in the order they were added */
const all = [...first, ...range, ...december, ...evening];
/* MRPs printed on the boxes, as confirmed by the shop on 20 December 2026 */
const boxMrp: Record<string, number> = {
  'deep-cob-12w-rose-gold': 960,
  'deep-cob-18w-white': 1340,
  'cylinder-cob-12w': 1000,
  'linear-10w-5-eye': 580,
  'nueon-rope-light-ip66-50m': 2200,
  'hope-candy-cob-spot-3w': 260,
  'hope-cob-downlight-3w': 400,
  'bldc-underlight-fan-6-blade': 9000,
  'mini-cob-spot-light': 80,
};
for (const slug of Object.keys(boxMrp)) {
  if (!all.some((p) => p.slug === slug)) throw new Error(`An MRP for an unknown product "${slug}"`);
}
const withMrp = all.map((p) => (boxMrp[p.slug] ? { ...p, mrp: boxMrp[p.slug], mrpSource: 'printed on the box, confirmed by the shop, 20 Dec 2026' } : p));
export const products: Product[] = [...withMrp.filter((p) => p.brand === 'Lakzen'), ...withMrp.filter((p) => p.brand !== 'Lakzen')];

/* "Brand name" plus "item name", as the client wants it everywhere */
export const title = (p: Pick<Product, 'brand' | 'name'>) => (p.brand ? `${p.brand} ${p.name}` : p.name);

/* The discount only when both the MRP and the shop's price are known */
export const discount = (p: Pick<Product, 'mrp' | 'price'>) =>
  p.mrp && p.price && p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

/* The site's public address, used in WhatsApp messages so they show the product's picture */
export const SITE = 'https://garg-electronics.vercel.app';
export const productUrl = (slug: string, colour?: string) => `${SITE}/products/${slug}${colour ? `-${colour}` : ''}/`;

/* A WhatsApp message about one product: the page address goes on its own line, so WhatsApp
   shows the product's picture and name as a preview card above the message */
export const orderLink = (item?: string, url?: string) =>
  `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(
    item
      ? `Hello Garg Electricals, please share price and availability for ${item}.${url ? `\n${url}` : ''}`
      : 'Hello Garg Electricals, I would like to place an order.',
  )}`;

export const bySlug = (slug: string) => {
  const p = products.find((x) => x.slug === slug);
  if (!p) throw new Error(`No product "${slug}"`);
  return p;
};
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
/* the shop's own listing on Google Maps */
  maps: 'https://maps.app.goo.gl/8HbCdUzMiuX49zCa9',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=Garg+Electricals-+Havells%2C+Budh+Vihar%2C+Delhi&destination_place_id=ChIJv2QQY6EGDTkR_dxPTU-Fzyc',
  mapEmbed: 'https://maps.google.com/maps?cid=2868658063304285437&hl=en&z=16&output=embed',
  lat: 28.7075999,
  lng: 77.0832079,
};
