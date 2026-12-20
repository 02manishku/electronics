/* The range the shop sent on 20 December 2026: every MRP and price below is the shop's own, from its
   WhatsApp list (kept in "new changes/raghav-2026-12-20.json"). `mrp` and `price` are in rupees. */
import type { ImageMetadata } from 'astro';
import type { Product, Option } from './products';

const tiles = import.meta.glob<ImageMetadata>('../assets/tiles/*.jpg', { eager: true, import: 'default' });
const tile = (name: string) => {
  const img = tiles[`../assets/tiles/${name}.jpg`];
  if (!img) throw new Error(`No tile picture "${name}"`);
  return img;
};

const WHITES = 'White, natural white or warm white';
/** The two versions many lights come in: one fixed colour of light, or three on one switch */
const threeInOne = (mrp: number, price: number, mrp3: number, price3: number): Option[] => [
  { id: 'single', name: 'Single colour', mrp, price },
  { id: '3in1', name: '3 in 1', mrp: mrp3, price: price3 },
];
const THREE = 'The 3 in 1 version has white, natural white and warm white in one light.';

const concealed = (w: number, mrp: number, price: number, more: Partial<Product> & { body2?: string } = {}): Product => {
  const { body2, ...rest } = more;
  return {
    slug: `lakzen-concealed-${w}w`, brand: 'Lakzen', name: `Concealed light ${w}W`, cat: 'Recessed',
    short: 'Round concealed downlight with spring clips',
    body: [`A ${w}W round concealed light for false ceilings. Spring clips hold it in the cutout.`, ...(body2 ? [body2] : [])],
    specs: [['Watts', `${w}W`], ['Shape', 'Round'], ['Mount', 'Recessed']],
    mrp, price, image: tile(`concealed-${w}w`), alt: `Lakzen ${w}W round concealed light`, ...rest,
  };
};

const panel = (w: number, inch: number, shape: 'round' | 'square', mrp: number, price: number, three?: [number, number]): Product => ({
  slug: `lakzen-panel-${w}w-${shape}`, brand: 'Lakzen', name: `LED panel ${w}W, ${inch} inch ${shape}`, cat: 'Panels',
  short: `${inch} inch ${shape} recessed LED panel`,
  body: [`A ${w}W ${shape} LED panel, ${inch} inch, recessed into a false ceiling with spring clips.`, ...(three ? [`Single colour comes in white, natural white or warm white. ${THREE}`] : [])],
  specs: [['Watts', `${w}W`], ['Size', `${inch} inch`], ['Shape', shape === 'round' ? 'Round' : 'Square'], ...(three ? [['Light', WHITES] as [string, string]] : [])],
  mrp, price, image: tile(`panel-${w}w-${shape}`), alt: `Lakzen ${w}W ${shape} LED panel`,
  ...(three && { options: threeInOne(mrp, price, three[0], three[1]) }),
});

const trimless = (w: number, shape: 'round' | 'square', mrp: number, price: number): Product => ({
  slug: `lakzen-trimless-surface-${w}w-${shape}`, brand: 'Lakzen', name: `Trimless surface light ${w}W, ${shape}`, cat: 'Surface',
  short: `${shape === 'round' ? 'Round' : 'Square'} surface light, no cutout needed`,
  body: [`A ${w}W ${shape} surface light. It fixes straight to the ceiling, so it needs no cutout and no false ceiling.`],
  specs: [['Watts', `${w}W`], ['Shape', shape === 'round' ? 'Round' : 'Square'], ['Mount', 'Surface']],
  mrp, price, image: tile(`trimless-${w}w-${shape}`), alt: `Lakzen ${w}W ${shape} trimless surface light`,
});

const dualCob = (w: number, body: 'black' | 'white', mrp: number, price: number): Product => ({
  slug: `hope-dual-cob-${w}w-${body}`, brand: 'Hope', name: `Dual COB ${w}W, ${body} body`, cat: 'Recessed',
  short: `Two COB lights in one ${body} frame`,
  body: [`A ${w}W recessed light with two COBs side by side in one ${body} frame. Both sit deep inside dark reflectors, which cuts glare.`],
  specs: [['Watts', `${w}W`], ['Lights', '2 COB'], ['Body', body === 'black' ? 'Black' : 'White'], ['Mount', 'Recessed']],
  mrp, price, image: tile(`dual-cob-${body}`), alt: `Hope dual COB light with a ${body} body`,
});

const drum = (w: number, id: 'titanium' | 'copper', mrp: number, price: number): Product => {
  const finish = id === 'titanium' ? 'titanium grey' : 'copper finish';
  return {
    slug: `hope-drum-light-${w}w-${id}`, brand: 'Hope', name: `Drum light ${w}W, ${finish}`, cat: 'Surface',
    short: `Surface drum light in a brushed ${finish}`,
    body: [`A ${w}W surface-mounted drum light with a brushed metal body in ${finish}. It fixes straight to a slab ceiling and needs no cutout.`],
    specs: [['Watts', `${w}W`], ['Finish', id === 'titanium' ? 'Titanium grey' : 'Copper'], ['Mount', 'Surface']],
    mrp, price, image: tile(`drum-${w}w-${id}`), alt: `Hope ${w}W drum light, ${finish}`,
  };
};

const charles = (w: number, mrp: number, price: number): Product => ({
  slug: `hope-charles-deep-panel-${w}w`, brand: 'Hope', name: `Charles deep down panel ${w}W`, cat: 'Recessed',
  short: 'Deep recessed panel with a black body and dark reflector',
  body: [`A ${w}W recessed panel set deep inside a dark reflector, so the light source stays out of sight. Black body with spring clips.`],
  specs: [['Watts', `${w}W`], ['Body', 'Black'], ['Mount', 'Recessed']],
  mrp, price, image: tile(`charles-${w}w`), alt: `Hope Charles ${w}W deep down panel`,
});

const wire = (size: string, mrp: number, price: number): Product => ({
  slug: `lakzen-wire-${size.replace('.', '-')}-sqmm-90m`, brand: 'Lakzen', name: `Wire ${size} sq mm, 90 m`, cat: 'Wires & Power',
  short: '100% copper house wire, flame retardant, 90 metre coil',
  body: [`Lakzen PVC insulated house wire, ${size} sq mm, in a 90 metre coil.`],
  specs: [['Size', `${size} sq mm`], ['Length', '90 m'], ['Conductor', '100% copper']],
  mrp, price, image: tile('lakzen-wire-coil'), alt: 'Coil of red Lakzen house wire', reference: true,
});

const driver = (amp: number, watts: number, mrp: number, price: number): Product => ({
  slug: `lakzen-driver-12v-${amp}a`, brand: 'Lakzen', name: `LED driver 12V, ${amp} amp`, cat: 'Wires & Power',
  short: `12V driver for LED strips, up to ${watts}W`,
  body: [`A 12V ${amp} amp LED driver for strip lights, up to ${watts}W. Screw terminals at both ends.`],
  specs: [['Output', `12V, ${amp} A`], ['Power', `${watts}W max`], ['Input', '110-265V']],
  mrp, price, image: tile(`driver-${amp}a`), alt: `Lakzen 12V ${amp} amp LED driver`,
});

const rope = (slug: string, brand: string, mrp: number | undefined, price: number): Product => ({
  slug, brand, name: 'Rope light IP66, 50 m', cat: 'Strips & Ropes',
  short: '120 LED per metre, IP66, 50 metre roll',
  body: ['A 50 metre roll of rope light with 120 LEDs per metre, rated IP66 for outdoor use.'],
  specs: [['Density', '120 LED per metre'], ['Length', '50 m'], ['Rating', 'IP66']],
  mrp, price, image: tile('rope-light'), alt: 'Roll of LED rope light', reference: true,
});

const strip = (leds: number, mrp: number, price: number): Product => ({
  slug: `led-strip-12v-${leds}-5m`, name: `LED strip 12V, ${leds} LED, 5 m`, cat: 'Strips & Ropes',
  short: `5 metre strip, ${leds} LED, runs on a 12V driver`,
  body: [`A 5 metre LED strip, ${leds} LED, for coves, shelves and false ceilings. It runs on 12V and needs a driver.`],
  specs: [['Density', `${leds} LED`], ['Length', '5 m'], ['Input', '12V, driver needed']],
  mrp, price, ...(leds === 240 ? { image: tile('strip-12v-240'), alt: 'Reel of 12V LED strip with 240 LEDs' } : { image: tile('strip-12v'), alt: 'Roll of 12V LED strip', reference: true }),
});

export const range: Product[] = [
  // Lakzen concealed lights
  concealed(7, 100, 50, { specs: [['Watts', '7W'], ['Shape', 'Round'], ['Light', 'White, 6500K'], ['Mount', 'Recessed']] }),
  concealed(9, 120, 60, { body2: THREE, options: threeInOne(120, 60, 150, 75) }),
  concealed(10, 150, 75, { short: 'Round concealed downlight, aluminium body', specs: [['Watts', '10W'], ['Shape', 'Round'], ['Body', 'Aluminium'], ['Mount', 'Recessed']] }),
  concealed(12, 180, 90, { short: 'Round concealed downlight, aluminium body', specs: [['Watts', '12W'], ['Shape', 'Round'], ['Body', 'Aluminium'], ['Light', 'White, 6500K'], ['Mount', 'Recessed']] }),
  concealed(16, 300, 150),
  // Lakzen recessed panels
  panel(10, 4, 'round', 160, 80, [260, 130]),
  panel(10, 4, 'square', 160, 80, [260, 130]),
  panel(15, 5, 'round', 260, 130, [360, 180]),
  panel(15, 5, 'square', 260, 130, [360, 180]),
  panel(18, 6, 'round', 300, 150, [400, 200]),
  panel(18, 6, 'square', 300, 150, [400, 200]),
  panel(24, 8, 'round', 520, 260),
  panel(24, 8, 'square', 520, 260),
  {
    slug: 'lakzen-panel-2x2-48w', brand: 'Lakzen', name: 'LED panel 48W, 2x2 feet', cat: 'Panels',
    short: '2x2 feet ceiling panel for offices and shops',
    body: ['A 48W LED panel, 2 feet by 2 feet, for grid ceilings in offices and shops.'],
    specs: [['Watts', '48W'], ['Size', '2 x 2 feet'], ['Shape', 'Square']],
    mrp: 1700, price: 850, image: tile('panel-2x2-48w'), alt: 'Lakzen 48W 2x2 feet LED ceiling panel',
  },
  // Lakzen deep, striker and tiltable
  ...([[8, 200, 100], [16, 300, 150]] as const).map(([w, mrp, price]): Product => ({
    slug: `lakzen-deep-light-${w}w`, brand: 'Lakzen', name: `Deep light ${w}W`, cat: 'Recessed',
    short: 'Round recessed light with a raised diffuser',
    body: [`A ${w}W round recessed light with a raised diffuser that spreads the light wide. Spring clips hold it in the cutout.`],
    specs: [['Watts', `${w}W`], ['Shape', 'Round'], ['Mount', 'Recessed']],
    mrp, price, image: tile(`deep-${w}w`), alt: `Lakzen ${w}W deep light`,
  })),
  {
    slug: 'lakzen-tiltable-cob-7w', brand: 'Lakzen', name: 'Tiltable COB spot light 7W', cat: 'Recessed',
    short: 'Recessed COB spot with a head that tilts',
    body: ['A 7W recessed COB spot light. The head tilts, so the light can be aimed at a wall, a shelf or a picture.'],
    specs: [['Watts', '7W'], ['Head', 'Tiltable'], ['Mount', 'Recessed']],
    mrp: 200, price: 100, image: tile('tiltable-cob-7w'), alt: 'Lakzen 7W tiltable COB spot light',
  },
  ...([[4, 90, 45], [8, 140, 70]] as const).map(([w, mrp, price]): Product => ({
    slug: `lakzen-striker-light-${w}w`, brand: 'Lakzen', name: `Striker light ${w}W`, cat: 'Surface',
    short: 'Small round surface light, fixed with two screws',
    body: [`A ${w}W small round surface light. Two screws through the rim fix it straight to the ceiling or wall.`],
    specs: [['Watts', `${w}W`], ['Shape', 'Round'], ['Mount', 'Surface']],
    mrp, price, image: tile('striker'), alt: 'Lakzen round striker light',
  })),
  // Lakzen surface lights
  ...([[12, 340, 170], [18, 440, 220]] as const).map(([w, mrp, price]): Product => ({
    slug: `lakzen-leora-surface-${w}w`, brand: 'Lakzen', name: `Leora surface light ${w}W`, cat: 'Surface',
    short: 'Round surface light, no cutout needed',
    body: [`A ${w}W round surface light. It fixes straight to the ceiling, so it needs no cutout and no false ceiling.`],
    specs: [['Watts', `${w}W`], ['Shape', 'Round'], ['Mount', 'Surface']],
    mrp, price, image: tile('leora'), alt: 'Lakzen Leora round surface light',
  })),
  trimless(18, 'round', 400, 200),
  trimless(18, 'square', 400, 200),
  {
    slug: 'lakzen-moon-surface-18w', brand: 'Lakzen', name: 'Moon surface light 18W', cat: 'Surface',
    short: 'Round surface light with a domed diffuser',
    body: ['An 18W round surface light with a domed diffuser. It fixes straight to the ceiling and needs no cutout.', THREE],
    specs: [['Watts', '18W'], ['Shape', 'Round'], ['Mount', 'Surface']],
    mrp: 400, price: 200, image: tile('moon-18w'), alt: 'Lakzen Moon 18W round surface light', options: threeInOne(400, 200, 600, 300),
  },
  trimless(24, 'round', 640, 320),
  trimless(24, 'square', 640, 320),
  // Lakzen flood lights
  {
    slug: 'lakzen-floodlight-240w', brand: 'Lakzen', name: 'Slim flood light 240W', cat: 'Outdoor',
    short: 'High-output IP66 flood light for grounds, parking and facades',
    body: ['A 240W slim LED flood light with an IP66 rating, for large open areas.', 'Comes with an adjustable mounting bracket.'],
    specs: [['Watts', '240W'], ['Rating', 'IP66'], ['Mount', 'Adjustable bracket']],
    mrp: 2700, price: 1350, image: tile('flood-240w'), alt: 'Lakzen 240W IP66 slim flood light',
  },
  {
    slug: 'lakzen-glass-flood-light-120w', brand: 'Lakzen', name: 'Glass model flood light 120W', cat: 'Outdoor',
    short: 'IP66 flood light with a glass front',
    body: ['A 120W LED flood light with a glass front and an IP66 rating, for yards, signs and building fronts.', 'Comes with an adjustable mounting bracket.'],
    specs: [['Watts', '120W'], ['Rating', 'IP66'], ['Front', 'Glass'], ['Mount', 'Adjustable bracket']],
    mrp: 2400, price: 1200, image: tile('flood-glass-120w'), alt: 'Lakzen 120W glass model IP66 flood light',
  },
  // Hope
  dualCob(14, 'black', 1400, 675),
  dualCob(14, 'white', 1400, 675),
  dualCob(24, 'black', 1700, 850),
  dualCob(24, 'white', 1700, 850),
  drum(12, 'titanium', 900, 450),
  drum(12, 'copper', 900, 450),
  drum(18, 'titanium', 1200, 600),
  drum(18, 'copper', 1200, 600),
  charles(12, 640, 320),
  charles(18, 850, 425),
  // Strips and ropes
  strip(240, 260, 130),
  strip(120, 200, 100),
  {
    slug: 'lakzen-smd-rope-light-50m', brand: 'Lakzen', name: 'SMD rope light, 50 m', cat: 'Strips & Ropes',
    short: '120 LED per metre, 50 metre roll',
    body: ['A 50 metre roll of SMD rope light with 120 LEDs per metre. Cut it to length and plug it in.'],
    specs: [['Density', '120 LED per metre'], ['Length', '50 m']],
    mrp: 5000, price: 2200, image: tile('rope-smd-box'), alt: 'Lakzen LED rope light box',
  },
  rope('lakzen-rope-light-ip66-50m', 'Lakzen', 5000, 2500),
  {
    ...rope('orient-rope-light-ip66-50m', 'Orient', 15000, 3000), name: 'Joylite LED rope light, 50 m',
    short: '120 LED per metre, IP65, warm white, 50 metre roll',
    body: ['A 50 metre roll of warm white rope light with 120 LEDs per metre, rated IP65 for indoor and outdoor use. It plugs straight in.'],
    specs: [['Density', '120 LED per metre'], ['Length', '50 m'], ['Light', 'Warm white'], ['Rating', 'IP65']],
    image: tile('orient-joylite-rope'), alt: 'Orient Joylite LED rope light and its box',
  },
  {
    ...rope('philips-rope-light-ip66-50m', 'Philips', 10999, 3700), name: 'Marathon Ultra rope light, 50 m',
    short: '120 LED per metre, IP65, 50 metre roll',
    body: ['A 50 metre roll of Philips Marathon Ultra rope light with 120 LEDs per metre, rated IP65 for outdoor use. Cut it and shape it to fit.'],
    specs: [['Density', '120 LED per metre'], ['Length', '50 m'], ['Rating', 'IP65']],
    mrpSource: 'in.shop.lighting.philips.com, Marathon Ultra', image: tile('philips-marathon-box'), alt: 'Philips Marathon Ultra LED rope light box', reference: undefined,
  },
  { ...rope('nueon-rope-light-ip66-50m', 'Nueon', undefined, 1100), image: tile('nueon-rope-box'), alt: 'Nueon 220V SMD LED rope light box', reference: undefined },
  // Wires, drivers and extension board
  wire('0.75', 1850, 900),
  wire('1', 2450, 1200),
  wire('2.5', 6000, 2910),
  wire('4', 9000, 4365),
  driver(5, 60, 340, 170),
  driver(10, 120, 400, 200),
  {
    slug: 'lakzen-extension-board-4-plus-1', brand: 'Lakzen', name: 'Extension board 4+1, 4 yard wire', cat: 'Wires & Power',
    short: 'Four sockets and one switch on a 4 yard wire',
    body: ['An extension board with four sockets and one switch, on a 4 yard wire.'],
    specs: [['Sockets', '4'], ['Switch', '1'], ['Wire', '4 yard']],
    mrp: 350, price: 175, image: tile('extension-4plus1'), alt: 'Lakzen 4+1 power strip in its box',
  },
  // Fan
  {
    slug: 'orient-polaris-fan', brand: 'Orient', name: 'Polaris ceiling fan', cat: 'Fans',
    short: 'High-speed ceiling fan with metallic trim, in four shades',
    body: ['A three-blade high-speed ceiling fan with a metallic finish and a decorative ring.', '370 RPM with 216 CMM air delivery. Available in chocolate brown, royal beige, glacier grey and white.'],
    specs: [['Blades', '3'], ['Speed', '370 RPM'], ['Air delivery', '216 CMM'], ['Shades', '4']],
    mrp: 4000, price: 2400, image: tile('polaris-brown'), alt: 'Orient Polaris ceiling fan in chocolate brown',
    colours: [
      { id: 'brown', name: 'Chocolate brown', swatch: '#5b4340', image: tile('polaris-brown'), alt: 'Orient Polaris ceiling fan in chocolate brown' },
      { id: 'beige', name: 'Royal beige', swatch: '#e4d3ba', image: tile('polaris-beige'), alt: 'Orient Polaris ceiling fan in royal beige' },
      { id: 'grey', name: 'Glacier grey', swatch: '#a9adac', image: tile('polaris-grey'), alt: 'Orient Polaris ceiling fan in glacier grey' },
      { id: 'white', name: 'White', swatch: '#f6f6f4', image: tile('polaris-white'), alt: 'Orient Polaris ceiling fan in white' },
    ],
  },
];
