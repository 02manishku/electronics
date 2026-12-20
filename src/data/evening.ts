/* What the shop sent on the evening of 20 December 2026 (kept in "new changes/raghav-20dec-3"): three fans and
   five 3 litre geysers. `price` is the shop's own. The geysers' MRPs and specs are the ones printed on their
   cartons, except the EcoLink, whose MRP is from ecolinklighting.in. The fans' are from each maker's page. */
import type { ImageMetadata } from 'astro';
import type { Product } from './products';

const tiles = import.meta.glob<ImageMetadata>('../assets/tiles/*.jpg', { eager: true, import: 'default' });
const tile = (name: string) => {
  const img = tiles[`../assets/tiles/${name}.jpg`];
  if (!img) throw new Error(`No tile picture "${name}"`);
  return img;
};

/** [short id in the address, name, swatch colour] */
type Shade = [string, string, string];
const fan = (pic: string, list: Shade[], p: Omit<Product, 'cat' | 'image' | 'alt' | 'colours'>): Product => {
  const colours = list.map(([id, name, swatch]) => ({ id, name, swatch, image: tile(`fan-${pic}-${id}`), alt: `${p.brand} ${p.name}, ${name.toLowerCase()}` }));
  return { ...p, cat: 'Fans', image: colours[0].image, alt: colours[0].alt, colours };
};
const instant = (pic: string, p: Omit<Product, 'cat' | 'image' | 'alt'>): Product => ({
  ...p, cat: 'Water heaters', image: tile(`geyser-${pic}`), alt: `${p.brand} ${p.name}, front view`,
});

export const evening: Product[] = [
  fan('orient-luna', [['blue', 'Steel blue', '#4b5470'], ['beige', 'Royal beige', '#c3a684'], ['brown', 'Metallic bronze copper', '#4a322c'], ['grey', 'Glacier grey', '#6b6b6c'], ['white', 'White', '#f6f6f4']], {
    slug: 'orient-luna-fan', brand: 'Orient', name: 'Luna ceiling fan',
    short: 'Decorative high-speed fan with a ring and blade trims',
    body: ['A three-blade high-speed ceiling fan with a metallic finish, a decorative ring and trims on the blades.', 'Extra-wide aluminium blades and a copper motor. 2 year warranty from Orient.'],
    specs: [['Sweep', '1200 mm'], ['Blades', 'Aluminium'], ['Motor', 'Copper'], ['Warranty', '2 years']],
    price: 2700, mrp: 4500, mrpSource: 'orientelectric.com, Luna 1200 mm',
  }),
  fan('orient-ariel', [['gold', 'Matte gold', '#c9b98f'], ['bronze', 'Metallic bronze copper', '#463b34'], ['grey', 'Daytone grey', '#86888b'], ['blue', 'Matte blue', '#2a3a63'], ['white', 'White', '#f6f6f4']], {
    slug: 'orient-ariel-fan', brand: 'Orient', name: 'Ariel ceiling fan',
    short: 'Metallic finish, decorative ring and trims, 370 RPM',
    body: ['A three-blade ceiling fan in a metallic finish, with a decorative ring and trims.', 'It runs at 370 RPM with 222 CMM air delivery from wide-tipped aluminium blades. 2 year warranty from Orient.'],
    specs: [['Speed', '370 RPM'], ['Air delivery', '222 CMM'], ['Sweep', '1200 mm'], ['Blades', 'Aluminium'], ['Warranty', '2 years']],
    price: 2600, mrp: 4500, mrpSource: 'orientelectric.com, Ariel 1200 mm',
  }),
  fan('crompton-alphabriz', [['brown', 'Brown', '#4a1c22'], ['white', 'Opal white', '#efefee']], {
    slug: 'crompton-alphabriz-fan', brand: 'Crompton', name: 'Surebreeze Alphabriz fan',
    short: 'Star rated ceiling fan with an anti-rust finish',
    body: ['A star rated three-blade ceiling fan with an anti-rust finish that keeps its shine.', 'Double ball bearings for a longer life. 2 year warranty from Crompton.'],
    specs: [['Blades', '3'], ['Sweep', '1200 mm'], ['Bearings', 'Double ball'], ['Warranty', '2 years']],
    price: 1350, mrp: 2599, mrpSource: 'crompton.co.in, Surebreeze Alphabriz',
  }),
  instant('crompton-rapidedge', {
    slug: 'crompton-rapidedge-3l', brand: 'Crompton', name: 'Rapidedge instant geyser, 3 L',
    short: '3 litre instant geyser with anti-scale technology',
    body: ['A 3 litre instant water heater with a 3000W element, for kitchens and wash basins.', 'Anti-scale technology makes it suitable for hard water up to 1000 ppm TDS.'],
    specs: [['Capacity', '3 L'], ['Wattage', '3000W'], ['Tank warranty', '5 years'], ['Element warranty', '2 years'], ['Product warranty', '2 years']],
    price: 2400, mrp: 4800, mrpSource: 'carton label, model IWRPED0PV65W30A003',
  }),
  instant('vguard-maha', {
    slug: 'vguard-maha-3l', brand: 'V-Guard', name: 'Maha instant geyser, 3 L',
    short: '3 litre instant geyser, connection pipes in the box',
    body: ['A 3 litre instant water heater with a 3 kW element, for kitchens and wash basins.', 'Two flexible connection pipes and an installation bolt come in the box.'],
    specs: [['Capacity', '3 L'], ['Wattage', '3 kW'], ['Tank warranty', '5 years'], ['Product warranty', '2 years']],
    price: 3100, mrp: 5050, mrpSource: 'carton label, model MAHA',
  }),
  instant('hindware-helio', {
    slug: 'hindware-helio-3l', brand: 'Hindware', name: 'Helio instant geyser, 3 L',
    short: '3 litre instant geyser, two connection pipes free',
    body: ['A 3 litre instant water heater with a 3000W element, for kitchens and wash basins.', 'It takes up to 0.65 MPa water pressure. Two connection pipes come in the box.'],
    specs: [['Capacity', '3 L'], ['Wattage', '3000W'], ['Pressure', '0.65 MPa'], ['Size', '220 x 190 x 350 mm'], ['Tank warranty', '5 years']],
    price: 2400, mrp: 6490, mrpSource: 'carton label, model HIWHHE3WP3VSS; same on hindware.com',
  }),
  instant('ecolink-thermogo', {
    slug: 'ecolink-thermogo-3l', brand: 'EcoLink', name: 'ThermoGo instant geyser, 3 L',
    short: '3 litre instant geyser built for hard water',
    body: ['A 3 litre instant water heater for kitchens and wash basins, built to resist hard water.', 'Triple safety protection. Connection pipes come in the box.'],
    specs: [['Capacity', '3 L'], ['Tank', 'SS 304'], ['Safety', 'Triple protection'], ['Tank warranty', '5 years']],
    price: 3000, mrp: 6499, mrpSource: 'ecolinklighting.in, ThermoGo 3 L',
  }),
  instant('kenstar-nexo', {
    slug: 'kenstar-nexo-3l', brand: 'Kenstar', name: 'Nexo instant geyser, 3 L',
    short: '3 litre instant geyser with a compact body',
    body: ['A compact 3 litre instant water heater with a 3000W element, for kitchens and wash basins.'],
    specs: [['Capacity', '3 L'], ['Wattage', '3000W'], ['Colour', 'White'], ['Size', '20 x 19.5 x 36.5 cm']],
    price: 2300, mrp: 5490, mrpSource: 'carton label, model KGTNEX03WP6V3K-DPA',
  }),
];
