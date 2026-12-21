/* What the shop sent on the afternoon of 20 December 2026 (kept in "new changes/raghav-20dec-2").
   `price` is the shop's own price from that message. `mrp` and the specs are from each maker's own page, named in
   `mrpSource`. The lights are from the shop's Drive folder, which gives no prices: see `rates` at the foot. Their
   watts are read off the labels in the photographs, and left out where no label could be read. */
import type { ImageMetadata } from 'astro';
import type { Product, Colour } from './products';

const tiles = import.meta.glob<ImageMetadata>('../assets/tiles/*.jpg', { eager: true, import: 'default' });
const tile = (name: string) => {
  const img = tiles[`../assets/tiles/${name}.jpg`];
  if (!img) throw new Error(`No tile picture "${name}"`);
  return img;
};

/** [short id in the address, name, swatch colour, tile picture] */
type Shade = [string, string, string, string];
const shades = (what: string, list: Shade[]): Colour[] =>
  list.map(([id, name, swatch, pic]) => ({ id, name, swatch, image: tile(pic), alt: `${what}, ${name.toLowerCase()}` }));

/* ── Fans ── */
const fan = (p: Omit<Product, 'cat' | 'image' | 'alt' | 'colours'> & { pic: string; list: Shade[] }): Product => {
  const { pic, list, ...rest } = p;
  const colours = shades(`${p.brand} ${p.name}`, list.map(([id, name, swatch, file]) => [id, name, swatch, `fan-${pic}-${file}`]));
  return { ...rest, cat: 'Fans', image: colours[0].image, alt: colours[0].alt, colours };
};

const fans: Product[] = [
  fan({
    slug: 'orient-rapid-air-fan', brand: 'Orient', name: 'Rapid Air ceiling fan', pic: 'orient-rapid-air',
    short: 'High-speed 380 RPM fan with ribbed blades',
    body: ['A three-blade high-speed ceiling fan with ribbed blades, for rooms that need a strong breeze.', 'The motor is 100% copper and runs on double ball bearings. 2 year warranty from Orient.'],
    specs: [['Speed', '380 RPM'], ['Air delivery', '210 CMM'], ['Sweep', '1200 mm'], ['Motor', 'Copper'], ['Warranty', '2 years']],
    price: 1600, mrp: 2630, mrpSource: 'orientelectric.com, Rapid Air 1200 mm',
    list: [['brown', 'Brown', '#4a1d27', 'brown'], ['pearl', 'Soft pearl', '#efe6d2', 'pearl'], ['white', 'White', '#f7f7f5', 'white']],
  }),
  fan({
    slug: 'orient-rapid-air-deco-fan', brand: 'Orient', name: 'Rapid Air Deco ceiling fan', pic: 'orient-rapid-air-deco',
    short: 'High-speed 380 RPM fan with decorative trims',
    body: ['The Rapid Air with a decorative trim on the motor and blades. Three ribbed aluminium blades.', 'Double ball bearings keep the motor quiet.'],
    specs: [['Speed', '380 RPM'], ['Air delivery', '210 CMM'], ['Sweep', '1200 mm'], ['Blades', 'Aluminium']],
    price: 1850, mrp: 2790, mrpSource: 'orientelectric.com, Rapid Air Deco 1200 mm',
    list: [['brown', 'Brown', '#3b2a24', 'brown'], ['pearl', 'Soft pearl', '#efe4c6', 'pearl'], ['white', 'White', '#f7f7f5', 'white']],
  }),
  fan({
    slug: 'orient-falcon-deco-fan', brand: 'Orient', name: 'Falcon Deco ceiling fan', pic: 'orient-falcon-deco',
    short: 'High-speed fan with a metallic ring and trims',
    body: ['A high-speed ceiling fan with a metallic ring and matching blade trims. The aluminium blades do not rust.', 'A 14-pole copper motor on double ball bearings. 2 year warranty from Orient.'],
    specs: [['Speed', '380 RPM'], ['Air delivery', '220 CMM'], ['Sweep', '1200 mm'], ['Motor', 'Copper, 14 pole'], ['Warranty', '2 years']],
    price: 2790, mrp: 4130, mrpSource: 'orientelectric.com, Falcon Deco 1200 mm, metallic bronze copper',
    list: [['bronze', 'Metallic bronze copper', '#4a3f35', 'bronze'], ['teal', 'Aqua teal', '#1f4a5f', 'teal'], ['grey', 'Daytone grey', '#8b8d90', 'grey'], ['manioca', 'Royal manioca', '#d3c08d', 'manioca']],
  }),
  fan({
    slug: 'orient-ecotech-prime-cx-fan', brand: 'Orient', name: 'Ecotech Prime CX BLDC fan', pic: 'orient-ecotech-prime-cx',
    short: '5 star BLDC fan with remote and LED indicator',
    body: ['A 5 star BLDC ceiling fan that runs on about 30 watts. It comes with a remote and has an LED indicator light.', '3 year warranty from Orient.'],
    specs: [['Power', '30W BLDC'], ['Speed', '350 RPM'], ['Air delivery', '230 CMM'], ['Sweep', '1200 mm'], ['Rating', '5 star'], ['Warranty', '3 years']],
    price: 3250, mrp: 4700, mrpSource: 'orientelectric.com, Ecotech Prime CX 1200 mm, metallic bronze copper',
    list: [['bronze', 'Metallic bronze copper', '#4b443e', 'bronze'], ['brown', 'Brown', '#43161f', 'brown'], ['oak', 'Oak wood', '#dba14e', 'oak']],
  }),
  fan({
    slug: 'orient-aeon-bldc-fan', brand: 'Orient', name: 'Aeon BLDC fan', pic: 'orient-aeon',
    short: 'Anti-dust BLDC fan with remote, 5 year warranty',
    body: ['A BLDC ceiling fan with curved blades and an anti-dust coating. Orient says it uses half the power of a regular fan.', 'The remote has a boost mode for quick cooling. 5 year warranty from Orient.'],
    specs: [['Motor', 'BLDC'], ['Air delivery', '225 CMM'], ['Sweep', '1200 mm'], ['Control', 'Remote'], ['Warranty', '5 years']],
    price: 4000, mrp: 6500, mrpSource: 'orientelectric.com, Aeon BLDC 1200 mm',
    list: [['white', 'Pixel white', '#f4f4f2', 'white'], ['cloud', 'Cloud grey', '#6f6d6b', 'cloud'], ['silver', 'Platinum silver', '#c3c7ca', 'silver'], ['tangerine', 'Tangerine brown', '#7a5f52', 'tangerine'], ['magma', 'Magma grey', '#6a615b', 'magma'], ['blue', 'Knight blue', '#1d2233', 'blue']],
  }),
  fan({
    slug: 'orient-aeroquiet-neu-fan', brand: 'Orient', name: 'Aeroquiet Neu fan', pic: 'orient-aeroquiet-neu',
    short: 'Quiet fan with blades shaped like a wing',
    body: ['A quiet ceiling fan with blades shaped like an aircraft wing. They are moulded in ABS, so they do not rust or bend, and wipe clean.', 'It works with a regular wall regulator. 2 year warranty from Orient.'],
    specs: [['Power', '53W'], ['Air delivery', '240 CMM'], ['Sweep', '1230 mm'], ['Blades', 'ABS'], ['Control', 'Regulator'], ['Warranty', '2 years']],
    price: 7000, mrp: 9350, mrpSource: 'orientelectric.com, Aeroquiet Neu 1230 mm',
    list: [['white', 'White', '#f5f5f3', 'white'], ['tangerine', 'Tangerine brown', '#7d564b', 'tangerine'], ['gold', 'Platinum gold', '#c9c7c0', 'gold'], ['latte', 'Creme latte', '#d6cfc5', 'latte'], ['olive', 'Dark olive', '#2d3a35', 'olive']],
  }),
  fan({
    slug: 'ecolink-airoturbo-fan', brand: 'EcoLink', name: 'AiroTurbo BLDC fan', pic: 'ecolink-airoturbo',
    short: '35W BLDC fan with remote and turbo mode',
    body: ['A 35W BLDC ceiling fan with a remote, a turbo mode and a 2, 4 or 6 hour timer. It turns both ways, for summer and winter.', 'EcoLink says it runs up to three times longer on an inverter.'],
    specs: [['Power', '35W BLDC'], ['Speed', '370 RPM'], ['Air delivery', '230 CMM'], ['Sweep', '1200 mm'], ['Control', 'Remote']],
    price: 2850, mrp: 4500, mrpSource: 'ecolinklighting.in, AiroTurbo',
    list: [['white', 'White', '#f6f6f6', 'white'], ['titanium', 'Titanium grey', '#6b6d6e', 'titanium']],
  }),
  fan({
    slug: 'ecolink-airogeometry-fan', brand: 'EcoLink', name: 'AiroGeometry BLDC fan', pic: 'ecolink-airogeometry',
    short: '5 star BLDC fan with a triangular hub',
    body: ['A 5 star BLDC ceiling fan with a triangular hub and an LED speed display. Aluminium blades and a copper-wound motor.', 'It has a remote, a turbo mode and a timer, and turns both ways for summer and winter.'],
    specs: [['Power', '35W BLDC'], ['Speed', '370 RPM'], ['Air delivery', '230 CMM'], ['Sweep', '1200 mm'], ['Rating', '5 star'], ['Control', 'Remote']],
    price: 4100, mrp: 5850, mrpSource: 'ecolinklighting.in, AiroGeometry 1200 mm, dark coffee brown',
    list: [['coffee', 'Dark coffee brown', '#231c1b', 'coffee'], ['silver', 'Silver mist', '#7f8a95', 'silver'], ['titanium', 'Titanium grey', '#3d3f47', 'titanium'], ['white', 'Pearl white', '#eeedf6', 'white'], ['blue', 'Ice blue', '#34495a', 'blue'], ['gold', 'Satin gold', '#ddd6cb', 'gold']],
  }),
  fan({
    slug: 'ecolink-airoquad-fan', brand: 'EcoLink', name: 'AiroQuad BLDC fan, 4 blade', pic: 'ecolink-airoquad',
    short: 'Four-blade 5 star BLDC fan with a square hub',
    body: ['A four-blade BLDC ceiling fan with a square hub and LED speed indicators. 5 star rated.', 'It has a remote, a turbo mode and a timer, and turns both ways for summer and winter.'],
    specs: [['Power', '35W BLDC'], ['Blades', '4'], ['Sweep', '1200 mm'], ['Rating', '5 star'], ['Control', 'Remote']],
    price: 5400, mrp: 7400, mrpSource: 'ecolinklighting.in, AiroQuad',
    list: [['black', 'Phantom black', '#17171a', 'black'], ['titanium', 'Titanium grey', '#55565f', 'titanium'], ['silver', 'Galactic silver', '#a3a3a3', 'silver'], ['brown', 'Rusty brown', '#5c5252', 'brown'], ['white', 'Pearl white', '#efeef8', 'white']],
  }),
  fan({
    slug: 'ecolink-airoelevate-fan', brand: 'EcoLink', name: 'AiroElevate BLDC fan', pic: 'ecolink-airoelevate',
    short: '5 star BLDC fan with an open ring hub',
    body: ['A 5 star BLDC ceiling fan with a tall body and an open ring at the hub.', 'It has a remote, a turbo mode and a timer, and turns both ways for summer and winter.'],
    specs: [['Power', '35W BLDC'], ['Blades', '3'], ['Sweep', '1200 mm'], ['Rating', '5 star'], ['Control', 'Remote']],
    price: 6500, mrp: 8700, mrpSource: 'ecolinklighting.in, AiroElevate',
    list: [['brown', 'Espresso brown', '#57504b', 'brown'], ['white', 'Silk white', '#d9d6da', 'white'], ['gold', 'Beige gold', '#d5cdc8', 'gold'], ['black', 'Phantom black', '#19191b', 'black']],
  }),
  fan({
    slug: 'crompton-fluido-wave-fan', brand: 'Crompton', name: 'SilentPro Fluido Wave fan', pic: 'crompton-fluido-wave',
    short: 'Near-silent fan with one flowing blade shape',
    body: ['A quiet ceiling fan whose blades and hub flow into one shape. The ABS body does not rust.', 'An anti-dust design collects less dirt than a regular fan.'],
    specs: [['Sweep', '1200 mm'], ['Body', 'ABS'], ['Blades', '3']],
    price: 5300, mrp: 11999, mrpSource: 'crompton.co.in, SilentPro Fluido Wave 1200 mm, conch cream',
    list: [['cream', 'Conch cream', '#f4f2ee', 'conch-cream'], ['blush', 'Cinnamon blush', '#f0cdb9', 'cinnamon-blush'], ['grey', 'Fog grey', '#b5b8bb', 'fog-grey'], ['black', 'Matt black', '#3c3f43', 'matt-black']],
  }),
  fan({
    slug: 'crompton-high-speed-toro-fan', brand: 'Crompton', name: 'High Speed Toro fan', pic: 'crompton-toro',
    short: '1 star rated high-speed fan, aluminium body',
    body: ['A star rated high-speed ceiling fan with an aluminium body that does not rust, and a metallic ring on the hub.'],
    specs: [['Body', 'Aluminium'], ['Blades', '3'], ['Rating', '1 star']],
    price: 2950, mrp: 4699, mrpSource: 'crompton.co.in, High Speed Toro',
    list: [['brown', 'Magic brown', '#4f4039', 'magic-brown'], ['birken', 'Birken effect', '#d8bf7e', 'birken-effect'], ['white', 'Silver magic white', '#f1efee', 'silver-magic-white'], ['grey', 'Warm grey', '#7a7970', 'warm-grey']],
  }),
  fan({
    slug: 'crompton-high-speed-rapidus-fan', brand: 'Crompton', name: 'High Speed Rapidus fan', pic: 'crompton-rapidus',
    short: 'High-speed fan with trims on every blade',
    body: ['A high-speed ceiling fan for quick cooling, with a metal body and a trim on every blade. It works with a regular wall regulator.'],
    specs: [['Sweep', '1200 mm'], ['Body', 'Metal'], ['Control', 'Regulator']],
    price: 2800, mrp: 4699, mrpSource: 'crompton.co.in, High Speed Rapidus 1200 mm',
    list: [['blue', 'Knight blue', '#1f3f74', 'knight-blue'], ['birken', 'Matte birken', '#a8935a', 'matte-birken'], ['grey', 'Pearl grey', '#41506b', 'pearl-grey'], ['tiramisu', 'Tiramisu', '#5e2c31', 'tiramisu']],
  }),
  fan({
    slug: 'crompton-ariyabriz-prime-fan', brand: 'Crompton', name: 'Surebreeze Ariyabriz Prime fan', pic: 'crompton-ariyabriz-prime',
    short: 'Star rated decorative fan, 2 year warranty',
    body: ['A star rated decorative ceiling fan with a finish that does not rust. The motor runs on double ball bearings.', '2 year warranty from Crompton.'],
    specs: [['Bearings', 'Double ball'], ['Blades', '3'], ['Warranty', '2 years']],
    price: 2200, mrp: 3409, mrpSource: 'crompton.co.in, Surebreeze Ariyabriz Prime',
    list: [['brown', 'Mink brown', '#43323a', 'mink-brown'], ['gold', 'Coral gold', '#ad8450', 'coral-gold']],
  }),
];

/* ── Chimneys: all 60 cm, wall mounted ── */
const chimney = (p: Omit<Product, 'cat' | 'image' | 'alt'> & { pic: string }): Product => {
  const { pic, ...rest } = p;
  return { ...rest, cat: 'Chimneys', image: tile(pic), alt: `${p.brand} ${p.name} in black` };
};
const chimneys: Product[] = [
  chimney({
    slug: 'havells-avior-pro-chimney', brand: 'Havells', name: 'Avior Pro chimney, 60 cm', pic: 'havells-avior-pro',
    short: 'Filterless, 1400 m³/h, touch and gesture control',
    body: ['A 60 cm filterless kitchen chimney with 1400 m³/h of suction. A wave of the hand or a touch runs it, and it cleans itself with heat.', 'Havells gives 2 years on the chimney and 15 years on the motor.'],
    specs: [['Suction', '1400 m³/h'], ['Size', '60 cm'], ['Control', 'Touch and gesture'], ['Cleaning', 'Heat auto clean'], ['Filter', 'Filterless'], ['Motor warranty', '15 years']],
    price: 11900, mrp: 23290, mrpSource: 'havells.com, Avior Pro 60 cm, GHKCNCJK60',
  }),
  chimney({
    slug: 'havells-avior-plus-chimney', brand: 'Havells', name: 'Avior Plus chimney, 60 cm', pic: 'havells-avior-plus',
    short: 'Curved, 1250 m³/h, gesture control',
    body: ['A 60 cm curved filterless kitchen chimney with 1250 m³/h of suction. It works with a wave of the hand and cleans itself with heat.', 'Havells gives 15 years on the motor.'],
    specs: [['Suction', '1250 m³/h'], ['Size', '60 cm'], ['Control', 'Gesture'], ['Cleaning', 'Heat auto clean'], ['Filter', 'Filterless'], ['Motor warranty', '15 years']],
    price: 11500, mrp: 19890, mrpSource: 'havells.com, Avior Plus 60, GHKCNBPK0',
  }),
  chimney({
    slug: 'havells-avior-neo-chimney', brand: 'Havells', name: 'Avior Neo chimney, 60 cm', pic: 'havells-avior-neo',
    short: 'Filterless, 1020 m³/h, touch and gesture control',
    body: ['A 60 cm filterless kitchen chimney with 1020 m³/h of suction. A wave of the hand or a touch runs it, and it cleans itself with heat.', 'Havells gives 2 years on the chimney and 15 years on the motor.'],
    specs: [['Suction', '1020 m³/h'], ['Size', '60 cm'], ['Control', 'Touch and gesture'], ['Cleaning', 'Heat auto clean'], ['Filter', 'Filterless'], ['Motor warranty', '15 years']],
    price: 9300, mrp: 16990, mrpSource: 'havells.com, Avior Neo 60 cm, GHKCNCMK60',
  }),
  chimney({
    slug: 'hindware-divina-neo-chimney', brand: 'Hindware', name: 'Divina Neo chimney, 60 cm', pic: 'hindware-divina-neo',
    short: 'Curved glass, 1200 m³/h, motion sensor and touch',
    body: ['A 60 cm curved glass, filterless chimney with 1200 m³/h of suction, three speeds and auto clean. It works by motion sensor or touch.', 'Hindware gives 2 years on the chimney and 10 years on the motor.'],
    specs: [['Suction', '1200 m³/h'], ['Size', '60 cm'], ['Control', 'Motion sensor and touch'], ['Speeds', '3'], ['Cleaning', 'Auto clean'], ['Motor warranty', '10 years']],
    price: 9300, mrp: 27990, mrpSource: 'hindware.com, Divina Neo 60, C 100596 (price including all taxes)',
  }),
  chimney({
    slug: 'hindware-divina-bldc-chimney', brand: 'Hindware', name: 'Divina BLDC chimney, 60 cm', pic: 'hindware-divina-bldc',
    short: 'BLDC motor, 1400 m³/h, motion sensor and touch',
    body: ['A 60 cm curved glass chimney with a BLDC motor, 1400 m³/h of suction and ten speeds. Filterless, with auto clean and two LED lamps.', 'Hindware gives 3 years on the chimney and 12 years on the motor.'],
    specs: [['Suction', '1400 m³/h'], ['Motor', 'BLDC'], ['Size', '60 cm'], ['Control', 'Motion sensor and touch'], ['Speeds', '10'], ['Motor warranty', '12 years']],
    price: 13000, mrp: 34490, mrpSource: 'hindware.com, Divina BLDC 60, C 100614 (price including all taxes)',
  }),
  chimney({
    slug: 'inalsa-kona-chimney', brand: 'Inalsa', name: 'Kona chimney, 60 cm', pic: 'inalsa-kona',
    short: 'Pyramid hood, 1100 m³/h, push button control',
    body: ['A 60 cm pyramid chimney in powder-coated black, with 1100 m³/h of suction. Push buttons set the speed and the light.'],
    specs: [['Suction', '1100 m³/h'], ['Size', '60 cm'], ['Control', 'Push button'], ['Filter', 'Filterless']],
    price: 5350, mrp: 17400, mrpSource: 'inalsaappliances.com, Kona 60BKEFL',
  }),
  chimney({
    slug: 'sunflame-genial-chimney', brand: 'Sunflame', name: 'Genial chimney, 60 cm', pic: 'sunflame-genial',
    short: 'Filterless, 1250 m³/h, motion sensor',
    body: ['A 60 cm filterless chimney with 1250 m³/h of suction, for hobs of up to four burners. It has a motion sensor, feather touch controls and one touch heat auto clean.', 'Sunflame gives 12 years on the motor.'],
    specs: [['Suction', '1250 m³/h'], ['Size', '60 cm'], ['Control', 'Motion sensor and touch'], ['Speeds', '3'], ['Cleaning', 'Heat auto clean'], ['Motor warranty', '12 years']],
    price: 9300, mrp: 21990, mrpSource: 'sunflame.com, CH Genial 60 AC GC',
  }),
  chimney({
    slug: 'padmini-cairo-chimney', brand: 'Padmini', name: 'Cairo chimney, 60 cm', pic: 'padmini-cairo',
    short: '1300 m³/h, gesture control, thermal auto clean',
    body: ['A 60 cm filterless chimney with 1300 m³/h of suction, gesture and touch control, an oil collector and thermal auto clean.', 'Padmini gives 2 years on the chimney and 10 years on the motor.'],
    specs: [['Suction', '1300 m³/h'], ['Size', '60 cm'], ['Control', 'Gesture and touch'], ['Cleaning', 'Thermal auto clean'], ['Motor warranty', '10 years']],
    price: 9000, mrp: 19500, mrpSource: 'padminiappliances.com, Cairo 60',
  }),
];

/* ── Lights from the shop's Drive folder ── */
const light = (p: Omit<Product, 'image' | 'alt' | 'colours'> & { pic?: string; alt?: string; list?: Shade[] }): Product => {
  const { pic, list, ...rest } = p;
  const what = p.brand ? `${p.brand} ${p.name}` : p.name;
  const colours = list && shades(what, list);
  return { ...rest, image: colours ? colours[0].image : tile(pic!), alt: p.alt ?? (colours ? colours[0].alt : what), ...(colours && { colours }) };
};
const adjustable = (w: number, shape: 'round' | 'square', extra: [string, string][] = []): Product => light({
  slug: `lakzen-adjustable-panel-${w}w-${shape}`, brand: 'Lakzen', name: `Adjustable panel ${w}W, ${shape}`, cat: 'Panels', pic: `adjustable-${w}w-${shape}`,
  short: `Rimless ${shape} panel with sliding clips`,
  body: [`A ${w}W rimless ${shape} panel. The clips at the back slide, so one panel fits cutouts of different sizes.`],
  specs: [['Watts', `${w}W`], ['Shape', shape === 'round' ? 'Round' : 'Square'], ['Clips', 'Adjustable'], ['Mount', 'Recessed'], ...extra],
});
const wall = (slug: string, name: string, pic: string, short: string, body: string, specs: [string, string][], alt: string): Product =>
  light({ slug, name, cat: 'Wall lights', pic, short, body: [body], specs: [...specs, ['Mount', 'Wall']], alt });

const lights: Product[] = [
  light({
    slug: 'lakzen-deep-cob-spot', brand: 'Lakzen', name: 'Metal deep COB light 15W', cat: 'Recessed',
    short: 'Deep-set COB with a finned heat sink, six finishes',
    body: ['A 15W recessed COB light with a metal body. The chip sits deep behind a lens, which cuts glare, and a finned heat sink keeps it cool.', 'Spring clips hold it in the cutout. 2 year guarantee.'],
    specs: [['Watts', '15W'], ['Light', 'COB'], ['Body', 'Metal, finned'], ['Mount', 'Recessed'], ['Guarantee', '2 years']],
    list: [['black-rose-gold', 'Black and rose gold', '#b06a44', 'deepcob-blackrose'], ['white-rose-gold', 'White and rose gold', '#e0b08e', 'deepcob-whiterose'], ['black-gun-black', 'Black and gun black', '#2b2c30', 'deepcob-blackgun'], ['black', 'Black', '#121314', 'deepcob-black'], ['black-chrome', 'Black and smoked chrome', '#6c6e70', 'deepcob-chrome'], ['white', 'White', '#f6f5f2', 'deepcob-white']],
  }),
  light({
    slug: 'ribbed-deep-cob-spot', brand: 'Lakzen', name: 'Creta COB 15W', cat: 'Recessed',
    short: 'Deep COB in a ribbed black body, curved reflector',
    body: ['A 15W recessed COB spot light in a ribbed black body, with a smooth curved reflector. The chip sits deep inside, which cuts glare.'],
    specs: [['Watts', '15W'], ['Light', 'COB'], ['Body', 'Ribbed, black'], ['Mount', 'Recessed']],
    list: [['rose-gold', 'Rose gold', '#b5673f', 'ribbed-rosegold'], ['gun-black', 'Gun black', '#2c2a2d', 'ribbed-gunblack']],
  }),
  light({
    slug: 'deep-spot-light-white', brand: 'Lakzen', name: 'COB light 8W, 3 in 1', cat: 'Recessed', pic: 'deep-spot-white',
    short: 'White deep-set spot light with spring clips',
    body: ['An 8W white recessed COB light with the lens set deep inside a smooth white reflector. Spring clips hold it in the cutout.', 'It has white, natural white and warm white in one light.'],
    specs: [['Watts', '8W'], ['Light', 'COB, 3 in 1'], ['Colour', 'White'], ['Mount', 'Recessed']],
  }),
  light({
    slug: 'hope-candy-cob-spot-3w', brand: 'Hope', name: 'Candy COB spot light 3W', cat: 'Recessed',
    short: 'Small 3W spot for cabinets, shelves and niches',
    body: ['A small 3W COB spot light for cabinets, shelves and niches. The wide reflector runs right to the edge, so there is no visible trim.'],
    specs: [['Watts', '3W'], ['Light', 'COB'], ['Model', 'HP-805'], ['Mount', 'Recessed']],
    list: [['rose-gold', 'Rose gold', '#c98a6b', 'candy-rosegold'], ['gun-black', 'Gun black', '#3a3638', 'candy-gunblack'], ['black', 'Matt black', '#17171a', 'candy-black']],
  }),
  light({
    slug: 'hope-cob-downlight-3w', brand: 'Hope', name: 'Ratina COB downlight 3W', cat: 'Recessed', pic: 'hope-cob-3w',
    short: 'Small white COB downlight, warm white',
    body: ['A small 3W COB downlight with a white trim and a faceted reflector. Spring clips hold it in the cutout.'],
    specs: [['Watts', '3W'], ['Light', 'COB, warm white'], ['Model', 'HP55/3'], ['Mount', 'Recessed']],
  }),
  light({
    slug: 'mini-cob-spot-light', name: 'Mini COB spot light 2W, white', cat: 'Recessed', pic: 'mini-cob-white',
    short: 'Small round spot for cabinets and shelves',
    body: ['A small round 2W COB spot light for cabinets, shelves and display units.'],
    specs: [['Watts', '2W'], ['Light', 'COB'], ['Shape', 'Round'], ['Mount', 'Recessed']],
  }),
  light({
    slug: 'mini-cob-spot-rose-gold', name: 'Mini COB spot light, rose gold', cat: 'Recessed', pic: 'mini-cob-blackrose',
    short: 'Small black spot with a rose gold reflector',
    body: ['A small round COB spot light with a black body and a rose gold reflector, for cabinets, shelves and niches.'],
    specs: [['Light', 'COB'], ['Reflector', 'Rose gold'], ['Shape', 'Round'], ['Mount', 'Recessed']],
  }),
  light({
    slug: 'hope-jupiter-cob-30w', brand: 'Hope', name: 'Jupiter COB downlight 30W', cat: 'Recessed', pic: 'hope-jupiter-30w',
    short: 'High-power COB downlight, 160 mm, for shops and halls',
    body: ['A 30W COB downlight for shops, halls and high ceilings. A wide faceted reflector and a large finned heat sink.'],
    specs: [['Watts', '30W'], ['Light', 'COB'], ['Size', '160 mm'], ['Model', 'HP435/30'], ['Mount', 'Recessed']],
  }),
  light({
    slug: 'hope-deep-panel-finned', brand: 'Hope', name: 'Deep recessed panel 18W', cat: 'Recessed',
    short: 'Soft round light set deep in a finned body',
    body: ['An 18W round recessed light with a soft diffuser set deep inside the rim, which cuts glare from the side. It has a finned heat sink and a separate Hope driver.'],
    specs: [['Watts', '18W'], ['Shape', 'Round'], ['Body', 'Metal, finned'], ['Driver', 'Separate'], ['Guarantee', '2 years']],
    list: [['black', 'Black', '#17181b', 'hopepanel-black'], ['white', 'White', '#f6f6f4', 'hopepanel-white']],
  }),
  adjustable(16, 'round', [['Light', 'Cool, warm and natural white']]),
  adjustable(18, 'square'),
  adjustable(24, 'round'),
  light({
    slug: 'framed-surface-panel-round', brand: 'Lakzen', name: 'Surface light 24W, round', cat: 'Surface', pic: 'framed-round',
    short: 'Round surface panel in a white frame',
    body: ['A 24W flat round surface light in a white frame. Two screws through the frame fix it straight to the ceiling, so it needs no cutout.'],
    specs: [['Watts', '24W'], ['Shape', 'Round'], ['Colour', 'White'], ['Mount', 'Surface']],
  }),
  light({
    slug: 'framed-surface-panel-square', brand: 'Lakzen', name: 'Surface light 24W, square', cat: 'Surface', pic: 'framed-square',
    short: 'Square surface panel in a white frame',
    body: ['A 24W flat square surface light in a white frame. Two screws through the frame fix it straight to the ceiling, so it needs no cutout.'],
    specs: [['Watts', '24W'], ['Shape', 'Square'], ['Colour', 'White'], ['Mount', 'Surface']],
  }),
  ...[15, 20].map((w) => light({
    slug: `lakzen-cylinder-light-${w}w`, brand: 'Lakzen', name: `Cylinder light ${w}W`, cat: 'Surface', pic: `lakzen-cylinder-${w}w`,
    short: 'Black surface cylinder with a rose gold reflector',
    body: [`A ${w}W surface-mounted cylinder light in matt black, with a rose gold reflector and a warm white COB. It needs no cutout and no false ceiling.`],
    specs: [['Watts', `${w}W`], ['Light', 'Warm white, 3000K'], ['Reflector', 'Rose gold'], ['Mount', 'Surface']],
    alt: `Lakzen ${w}W black cylinder light with a rose gold reflector`,
  })),
  light({
    slug: 'egg-surface-cob-light', brand: 'Hope', name: 'Aura cylinder light 12W', cat: 'Surface', pic: 'egg-cob',
    short: 'Rounded surface light in brushed titanium grey',
    body: ['A 12W rounded surface-mounted COB light in brushed titanium grey, with a dark mirrored reflector. It fixes straight to a slab ceiling.'],
    specs: [['Watts', '12W'], ['Light', 'COB'], ['Finish', 'Titanium grey'], ['Mount', 'Surface']],
    alt: 'Egg-shaped surface light in brushed titanium grey',
  }),
  light({
    slug: 'track-light', brand: 'Lakzen', name: 'Track light 30W', cat: 'Track & Spot',
    short: 'Cylinder head for a ceiling track, turns and tilts',
    body: ['A 30W cylinder spot light that clips into a ceiling track. The head turns 350° and tilts 90°, so it can be aimed at a wall, a shelf or a display.', '2 year guarantee.'],
    specs: [['Watts', '30W'], ['Guarantee', '2 years'], ['Turn', '350°'], ['Tilt', '90°'], ['Mount', 'Ceiling track']],
    list: [['black', 'Black', '#17181a', 'track-black'], ['white', 'White', '#f4f4f2', 'track-white']],
  }),
  light({
    slug: 'ribbed-track-light', brand: 'Hope', name: 'Track light 50W', cat: 'Track & Spot', pic: 'track-ribbed',
    short: 'White track head with a black ribbed heat sink',
    body: ['A 50W COB spot light for a ceiling track, white with a black ribbed heat sink. The head turns 350° and tilts 90°.'],
    specs: [['Watts', '50W'], ['Light', 'COB'], ['Turn', '350°'], ['Tilt', '90°'], ['Mount', 'Ceiling track']],
  }),
  light({
    slug: 'hope-surface-spot-white', brand: 'Hope', name: 'Wall light 30W', cat: 'Track & Spot', pic: 'spot-white',
    short: 'Spot head on a round base, no track needed',
    body: ['A 30W white cylinder spot light on its own round base. It fixes to a ceiling or wall without a track, and the head can be aimed.'],
    specs: [['Watts', '30W'], ['Light', 'COB'], ['Head', 'Adjustable'], ['Mount', 'Surface, round base']],
  }),
  light({
    slug: 'ribbed-surface-spot', brand: 'Hope', name: 'Wall light 50W', cat: 'Track & Spot', pic: 'spot-ribbed',
    short: 'COB spot on a round base, black ribbed heat sink',
    body: ['A 50W white COB spot light with a black ribbed heat sink, on its own round base. It fixes to a ceiling or wall without a track, and the head can be aimed.'],
    specs: [['Watts', '50W'], ['Light', 'COB'], ['Head', 'Adjustable'], ['Mount', 'Surface, round base']],
  }),
  light({
    slug: 'step-light', name: 'Step light', cat: 'Wall lights',
    short: 'Recessed light for stairs and passages',
    body: ['A square light that sits inside the wall beside stairs or along a passage. A hooded, ribbed opening throws the light down, away from your eyes.'],
    specs: [['Shape', 'Square'], ['Light', 'Downward'], ['Mount', 'Recessed in the wall']],
    list: [['black', 'Black', '#1b1c20', 'step-black'], ['white', 'White', '#f3f3f1', 'step-white']],
  }),
  wall('up-down-wall-light', 'Up and down wall light', 'wall-2way', 'Black wall light, one beam up and one down', 'A small black wall light that throws one wide beam up and one down. Good for either side of a door or along a plain wall.', [['Beams', '2'], ['Body', 'Black']], 'Black wall light with one beam up and one down'),
  wall('four-beam-wall-light', 'Up and down wall light, 4 beam', 'wall-4beam', 'Two beams up and two down', 'A black wall light with two narrow beams up and two down, which cross to make a pattern on the wall.', [['Beams', '4'], ['Body', 'Black']], 'Black wall light with two beams up and two down'),
  wall('six-beam-wall-light', 'Up and down wall light, 6 beam', 'wall-6beam', 'Three beams up and three down', 'A wide black wall light with three beams up and three down, which cross to make a pattern on the wall.', [['Beams', '6'], ['Body', 'Black']], 'Curved black wall light with three beams up and three down'),
  wall('eight-beam-wall-light', 'Up and down wall light, 8 beam', 'wall-8beam', 'Four beams up and four down', 'A long black wall light with four beams up and four down, for wide walls.', [['Beams', '8'], ['Body', 'Black']], 'Long black wall light with four beams up and four down on marble'),
  wall('four-way-cube-wall-light', 'Cube wall light, 4 way', 'wall-4way', 'Light on all four sides of a small cube', 'A small black cube that throws light up, down, left and right, making a cross on the wall.', [['Directions', '4'], ['Body', 'Black']], 'Black cube wall light throwing light in four directions'),
  wall('star-wall-light', 'Star wall light', 'wall-star', 'Round light that throws rays all around', 'A round black wall light that throws rays in every direction, like a star on the wall.', [['Shape', 'Round'], ['Body', 'Black']], 'Round wall light throwing rays in a star pattern'),
  wall('globe-wall-light', 'Globe wall light', 'wall-globe', 'Glowing globe with a beam up and down', 'A glowing globe in a black ring, with a beam of light above and below.', [['Shape', 'Globe'], ['Body', 'Black']], 'Globe wall light with a black ring and beams up and down'),
  wall('oval-wall-light', 'Oval wall light', 'wall-oval', 'Slim oval that glows, with a beam up and down', 'A slim oval wall light with a soft glowing face and a beam of light above and below.', [['Shape', 'Oval']], 'Oval wall light glowing warm on a wooden wall'),
  light({
    slug: 'hope-wall-arm-light-w903', brand: 'Hope', name: 'Wall arm light W903', cat: 'Wall lights', pic: 'hope-w903',
    short: 'Black arm light with a round lit disc',
    body: ['A black wall light on an arm, with a round disc that lights downward.'],
    specs: [['Model', 'HP-W903'], ['Body', 'Black'], ['Mount', 'Wall arm']],
  }),
  light({
    slug: 'neon-rope-light-warm-white', brand: 'Hope', name: 'Neon rope light 30 m, warm white', cat: 'Strips & Ropes', pic: 'neon-rope',
    short: 'Bendable rope with a smooth, even glow',
    body: ['A 30 m roll of bendable neon rope light with a smooth, even glow and no visible dots. For outlines, signs, coves and curves.'],
    specs: [['Length', '30 m'], ['Light', 'Warm white'], ['Type', 'Neon rope']],
    alt: 'Roll of warm white neon rope light, lit',
  }),
];

/* ── What the lights cost ──
   `posted` is the shop's own price, from its Instagram posts (the reel shows the same light) or its messages.
   `adopted` began as the middle of what similar lights sold for on Flipkart on 20 December 2026; the shop has
   since taken these as its own prices. Every other light here is "Price on request", as the shop asked
   on 20 December 2026. */
const posted: Record<string, [price: number, where: string]> = {
  'lakzen-deep-cob-spot': [250, 'Dgt4PmEBoBH, 15W metal COB'],
  'lakzen-adjustable-panel-16w-round': [200, 'DWJ7zZukz85, 16W adjustable panel'],
  'lakzen-adjustable-panel-18w-square': [200, 'Da2Fho3BYYF, 18W adjustable panel'],
  'lakzen-cylinder-light-15w': [270, 'DgT57BLBdeC, 15W cylinder'],
  'lakzen-cylinder-light-20w': [430, 'DaLKYhvhcpP, 20W cylinder'],
  'hope-candy-cob-spot-3w': [130, 'DhHj2_-ouqI, premium 3W spot'],
  'mini-cob-spot-light': [40, 'DX37PsOhXP9, 2W spot'],
  'ribbed-deep-cob-spot': [250, 'the shop on WhatsApp, 21 Dec 2026: Lakzen 15W Creta COB, MRP 500'],
  'deep-spot-light-white': [150, 'the shop on WhatsApp, 21 Dec 2026: Lakzen 8W 3in1 COB, MRP 300'],
  'neon-rope-light-warm-white': [2000, 'the shop on WhatsApp, 21 Dec 2026: Hope neon rope light 30m, MRP 4000'],
  'hope-wall-arm-light-w903': [600, 'the shop on WhatsApp, 21 Dec 2026: MRP 1200'],
  'four-way-cube-wall-light': [250, 'the shop on WhatsApp, 21 Dec 2026: MRP 500'],
  'star-wall-light': [550, 'the shop on WhatsApp, 21 Dec 2026: MRP 1100'],
  'globe-wall-light': [750, 'the shop on WhatsApp, 21 Dec 2026: MRP 1700'],
  'oval-wall-light': [800, 'the shop on WhatsApp, 21 Dec 2026: MRP 1600'],
  'eight-beam-wall-light': [500, 'the shop on WhatsApp, 21 Dec 2026: MRP 1000'],
  'six-beam-wall-light': [350, 'the shop on WhatsApp, 21 Dec 2026: MRP 700'],
  'four-beam-wall-light': [250, 'the shop on WhatsApp, 21 Dec 2026: MRP 500'],
  'up-down-wall-light': [225, 'the shop on WhatsApp, 21 Dec 2026: MRP 500'],
  'step-light': [200, 'the shop on WhatsApp, 21 Dec 2026: MRP 400'],
  'ribbed-surface-spot': [1200, 'the shop on WhatsApp, 21 Dec 2026: MRP 2400'],
  'hope-surface-spot-white': [600, 'the shop on WhatsApp, 21 Dec 2026: MRP 1300'],
  'ribbed-track-light': [1200, 'the shop on WhatsApp, 21 Dec 2026: MRP 2400'],
  'egg-surface-cob-light': [500, 'the shop on WhatsApp, 21 Dec 2026: MRP 1000'],
  'framed-surface-panel-round': [320, 'the shop on WhatsApp, 21 Dec 2026: MRP 700'],
  'framed-surface-panel-square': [320, 'the shop on WhatsApp, 21 Dec 2026: MRP 700'],
  'hope-deep-panel-finned': [350, 'the shop on WhatsApp, 21 Dec 2026: MRP 700'],
  'hope-jupiter-cob-30w': [700, 'the shop on WhatsApp, 21 Dec 2026: MRP 1400'],
  'mini-cob-spot-rose-gold': [125, 'the shop on WhatsApp, 21 Dec 2026: MRP 250'],
  'hope-cob-downlight-3w': [100, 'the shop on WhatsApp, 21 Dec 2026: MRP 200'],
  'track-light': [600, 'DeLv9llBtUe, 30W track light'],
};
const adopted: Record<string, [price: number, why: string]> = {
  'lakzen-adjustable-panel-24w-round': [320, "the shop's 24W trimless surface light"],
};
/* Lakzen is the shop's own brand, so the shop sets these MRPs itself (20 December 2026: twice its price).
   Other makers' MRPs are never worked out this way; they come from the maker or the box. */
const ownMrp: Record<string, number> = {
  'lakzen-deep-cob-spot': 500,
  'lakzen-adjustable-panel-16w-round': 400,
  'lakzen-adjustable-panel-18w-square': 400,
  'lakzen-cylinder-light-15w': 540,
  'lakzen-cylinder-light-20w': 860,
  'ribbed-deep-cob-spot': 500,
  'deep-spot-light-white': 300,
  'track-light': 1200,
  'lakzen-adjustable-panel-24w-round': 640,
};
/* MRPs given by the shop on WhatsApp on 21 December 2026 */
const sentMrp: Record<string, number> = {
  'neon-rope-light-warm-white': 4000,
  'hope-wall-arm-light-w903': 1200,
  'hope-cob-downlight-3w': 200,
  'mini-cob-spot-rose-gold': 250,
  'hope-jupiter-cob-30w': 1400,
  'hope-deep-panel-finned': 700,
  'framed-surface-panel-square': 700,
  'framed-surface-panel-round': 700,
  'egg-surface-cob-light': 1000,
  'ribbed-track-light': 2400,
  'hope-surface-spot-white': 1300,
  'ribbed-surface-spot': 2400,
  'step-light': 400,
  'up-down-wall-light': 500,
  'four-beam-wall-light': 500,
  'six-beam-wall-light': 700,
  'eight-beam-wall-light': 1000,
  'oval-wall-light': 1600,
  'globe-wall-light': 1700,
  'star-wall-light': 1100,
  'four-way-cube-wall-light': 500,
};
const priced = lights.map((p): Product => {
  const [price] = posted[p.slug] ?? adopted[p.slug] ?? [];
  const mrp = ownMrp[p.slug] ?? sentMrp[p.slug];
  const mrpSource = sentMrp[p.slug] ? 'sent by the shop, 21 Dec 2026' : "the shop's own MRP for its house brand, Dec 2026";
  return { ...p, ...(price && { price }), ...(mrp && { mrp, mrpSource }) };
});
for (const slug of [...Object.keys(posted), ...Object.keys(adopted)]) {
  if (!lights.some((p) => p.slug === slug)) throw new Error(`A price for an unknown light "${slug}"`);
}

export const december: Product[] = [...fans, ...chimneys, ...priced];
