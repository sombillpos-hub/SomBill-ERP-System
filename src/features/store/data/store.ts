/* Mock data for a SomBill tenant's public online store (hodan-fashion.sombill.so).
 * Everything mirrors what the ERP already holds: products + variants + stock per branch,
 * branches, payment methods, delivery zones. The real store reads it from
 *   GET /api/store/:tenant/catalog, /products/:slug, /branches, /zones  (public, cached)
 */
import { seeded } from '@store/lib/utils'

export type Bi = { so: string; en: string }
export const bi = (so: string, en: string): Bi => ({ so, en })

/* ───────── tenant ───────── */
export const TENANT = {
  id: 'org_hodan',
  name: 'Hodan Fashion',
  full: 'Hodan Fashion & Footwear',
  slug: 'hodan-fashion',
  domain: 'hodan-fashion.sombill.so',
  monogram: 'H',
  tagline: bi('Kabo, dhar iyo qurxin — 4 laamood, hal dukaan online ah.', 'Shoes, fashion & accessories — 4 branches, one online store.'),
  phone: '+252 61 555 0142',
  whatsapp: '252615550142',
  email: 'orders@hodanfashion.so',
  rate: 25700, // SOS per USD (from the ERP currency settings)
  freeDeliveryOver: 50,
  points: 1, // loyalty points per $1
}

export type BrandPreset = { key: string; name: string; c: [string, string, string, string, string]; light: string; deep: string; deeper: string }
/** Each tenant picks its own brand colours in Settings → Online store. */
export const BRAND_PRESETS: BrandPreset[] = [
  { key: 'ember', name: 'Ember (SomBill)', c: ['#BC0007', '#D8170B', '#E94312', '#F36A19', '#FC8321'], light: '#FFB070', deep: '#7f0005', deeper: '#5a0003' },
  { key: 'emerald', name: 'Emerald', c: ['#06573D', '#0B7A55', '#12A06F', '#1DBE85', '#3BE0A4'], light: '#9BF5D2', deep: '#043B29', deeper: '#022A1D' },
  { key: 'royal', name: 'Royal Blue', c: ['#14317E', '#1D44A8', '#2D5FD3', '#4479EB', '#6C9BFF'], light: '#B5CCFF', deep: '#0C2160', deeper: '#081646' },
  { key: 'orchid', name: 'Orchid', c: ['#4A1E9E', '#5D2CC2', '#7C4DFF', '#9B6BFF', '#C39BFF'], light: '#E2CCFF', deep: '#331372', deeper: '#230C52' },
  { key: 'gold', name: 'Desert Gold', c: ['#8A4B00', '#A85F00', '#D18000', '#EDA21A', '#FFC44D'], light: '#FFE1A1', deep: '#5E3300', deeper: '#3F2200' },
]

/* ───────── branches ───────── */
export type Branch = { id: string; name: string; area: Bi; city: string; phone: string; hours: Bi; x: number; y: number; pickup: string; hue: number; warehouse?: boolean; lat: number; lng: number }
export const BRANCHES: Branch[] = [
  { id: 'hq', name: 'Hodan HQ', area: bi('Hodan, ag Taleex', 'Hodan, near Taleex'), city: 'Muqdisho', phone: '+252 61 555 0142', hours: bi('Sabti–Khamiis 8:00–22:00', 'Sat–Thu 8:00–22:00'), x: 62, y: 72, pickup: '2h', hue: 8, lat: 2.0411, lng: 45.3093 },
  { id: 'bakaara', name: 'Bakaara Market', area: bi('Suuqa Bakaaraha, Wadada Wadnaha', 'Bakaara Market, Wadnaha Rd'), city: 'Muqdisho', phone: '+252 61 555 7781', hours: bi('Sabti–Khamiis 7:30–21:00', 'Sat–Thu 7:30–21:00'), x: 57, y: 76, pickup: '2h', hue: 24, lat: 2.0469, lng: 45.3297 },
  { id: 'hargeisa', name: 'Hargeisa Center', area: bi('Waheen, Hargeysa', 'Waheen, Hargeisa'), city: 'Hargeysa', phone: '+252 63 444 1290', hours: bi('Sabti–Khamiis 8:00–21:00', 'Sat–Thu 8:00–21:00'), x: 36, y: 18, pickup: '3h', hue: 350, lat: 9.5624, lng: 44.077 },
  { id: 'garowe', name: 'Garowe Mall', area: bi('Bartamaha Garoowe', 'Central Garowe'), city: 'Garoowe', phone: '+252 90 777 3104', hours: bi('Sabti–Khamiis 8:30–20:30', 'Sat–Thu 8:30–20:30'), x: 70, y: 36, pickup: '3h', hue: 36, lat: 8.4064, lng: 48.4845 },
]
export const WAREHOUSE = { id: 'wh', name: 'Central Warehouse' }
export const STOCK_LOCS = ['hq', 'bakaara', 'hargeisa', 'garowe', 'wh'] as const
export type Loc = (typeof STOCK_LOCS)[number]
export const branchName = (id: string) => BRANCHES.find((b) => b.id === id)?.name ?? (id === 'wh' ? WAREHOUSE.name : id)

/* ───────── delivery zones ───────── */
export type Zone = { id: string; city: string; name: string; fee: number; eta: Bi; from: Loc }
export const ZONES: Zone[] = [
  ...['Hodan', 'Wadajir', 'Waberi', 'Howlwadaag', 'Hamarweyne', 'Hamarjajab', 'Bondhere', 'Shingani'].map((n, i) => ({ id: `mg-${i}`, city: 'Muqdisho', name: n, fee: i < 4 ? 1.5 : 2, eta: bi('Maanta, 2–4 saac', 'Today, 2–4 hrs'), from: (i % 2 ? 'bakaara' : 'hq') as Loc })),
  ...['Dharkenley', 'Kaxda', 'Yaqshid', 'Karaan', 'Heliwa', 'Daynile'].map((n, i) => ({ id: `mo-${i}`, city: 'Muqdisho', name: n, fee: 3, eta: bi('Maanta, 3–6 saac', 'Today, 3–6 hrs'), from: 'hq' as Loc })),
  ...['Waheen', 'Jigjiga Yar', '26 June', 'Calamadaha'].map((n, i) => ({ id: `hg-${i}`, city: 'Hargeysa', name: n, fee: 2, eta: bi('Maanta, 3–5 saac', 'Today, 3–5 hrs'), from: 'hargeisa' as Loc })),
  ...['Bartamaha', 'Laanta Hawada', 'Wadada Boosaaso'].map((n, i) => ({ id: `gw-${i}`, city: 'Garoowe', name: n, fee: 2, eta: bi('Berri subax', 'Tomorrow morning'), from: 'garowe' as Loc })),
]

/* ───────── payments ───────── */
export type PayKey = 'evc' | 'zaad' | 'edahab' | 'whatsapp' | 'cod'
export const PAYMENTS: { key: PayKey; name: Bi; op: Bi; color: string; color2: string; ussd?: string; desc: Bi }[] = [
  { key: 'evc', name: bi('EVC Plus', 'EVC Plus'), op: bi('Hormuud', 'Hormuud'), color: '#2FA3FF', color2: '#0B4FA8', ussd: '*712*', desc: bi('Codsi lacag-bixin ayaa telefoonkaaga u imanaya — PIN-ka geli.', 'A payment prompt pops up on your phone — enter your PIN.') },
  { key: 'zaad', name: bi('Zaad', 'Zaad'), op: bi('Telesom', 'Telesom'), color: '#22C55E', color2: '#116B32', ussd: '*220*', desc: bi('Ku bixi Zaad — Hargeysa iyo Waqooyi.', 'Pay with Zaad — Hargeisa & the north.') },
  { key: 'edahab', name: bi('eDahab', 'eDahab'), op: bi('Somtel', 'Somtel'), color: '#FFC43D', color2: '#B07A00', ussd: '*110*', desc: bi('Ku bixi eDahab, xaqiijin degdeg ah.', 'Pay with eDahab, instant confirmation.') },
  { key: 'whatsapp', name: bi('WhatsApp', 'WhatsApp'), op: bi('Dalab gacanta', 'Chat order'), color: '#3BE07F', color2: '#128C3E', desc: bi('Dalabka WhatsApp ku dir — shaqaalaha ayaa kuu xaqiijinaya.', 'Send the order on WhatsApp — staff confirm it with you.') },
  { key: 'cod', name: bi('Lacag caddaan ah', 'Cash on delivery'), op: bi('Marka la keeno', 'On delivery / pickup'), color: '#FFB547', color2: '#C27803', desc: bi('Lacagta bixi marka alaabta la keeno ama aad ka qaadato laanta.', 'Pay when it arrives or when you pick it up.') },
]

/* ───────── catalogue ───────── */
export type Kind = 'sneaker' | 'runner' | 'formal' | 'boot' | 'heel' | 'sandal' | 'abaya' | 'shirt' | 'kameez' | 'jacket' | 'macawiis' | 'bag' | 'tote' | 'watch' | 'shades' | 'wallet' | 'kids'
export type Cat = 'sneakers' | 'formal' | 'women' | 'modest' | 'men' | 'kids' | 'bags' | 'accessories'
export const CATS: { key: Cat; name: Bi; kind: Kind; color: string }[] = [
  { key: 'sneakers', name: bi('Sneakers', 'Sneakers'), kind: 'sneaker', color: '#F4F1EC' },
  { key: 'formal', name: bi('Kabo rasmi ah', 'Formal shoes'), kind: 'formal', color: '#5A2E14' },
  { key: 'women', name: bi('Kabaha haweenka', 'Heels & sandals'), kind: 'heel', color: '#BC0007' },
  { key: 'modest', name: bi('Cabaayado & Jilbaab', 'Abaya & Jilbab'), kind: 'abaya', color: '#1E1A22' },
  { key: 'men', name: bi('Dharka ragga', 'Menswear'), kind: 'shirt', color: '#2D5FD3' },
  { key: 'kids', name: bi('Carruurta', 'Kids'), kind: 'kids', color: '#22C55E' },
  { key: 'bags', name: bi('Boorsooyin', 'Bags'), kind: 'tote', color: '#8B4A1E' },
  { key: 'accessories', name: bi('Qurxin', 'Accessories'), kind: 'watch', color: '#C9CED6' },
]

export type Colour = { name: string; so: string; hex: string }
const C = {
  black: { name: 'Black', so: 'Madow', hex: '#1F1B1C' },
  white: { name: 'White', so: 'Cad', hex: '#F4F1EC' },
  navy: { name: 'Navy', so: 'Buluug madow', hex: '#1D2A4D' },
  brown: { name: 'Brown', so: 'Bunni', hex: '#6B3A1E' },
  tan: { name: 'Tan', so: 'Bunni khafiif', hex: '#B7793F' },
  red: { name: 'Red', so: 'Casaan', hex: '#C1121F' },
  grey: { name: 'Grey', so: 'Cawl', hex: '#8E9196' },
  beige: { name: 'Beige', so: 'Beej', hex: '#D9C3A0' },
  olive: { name: 'Olive', so: 'Saytuun', hex: '#5D6B3A' },
  maroon: { name: 'Maroon', so: 'Guduud', hex: '#5B1F2B' },
  blue: { name: 'Blue', so: 'Buluug', hex: '#2D6CDF' },
  green: { name: 'Green', so: 'Cagaar', hex: '#14A36B' },
  pink: { name: 'Blush', so: 'Casaan khafiif', hex: '#E7A3A8' },
  lilac: { name: 'Lilac', so: 'Lilaac', hex: '#A98BFF' },
  silver: { name: 'Silver', so: 'Lacag', hex: '#C9CED6' },
  gold: { name: 'Gold', so: 'Dahab', hex: '#D6A640' },
  orange: { name: 'Orange', so: 'Oranji', hex: '#F36A19' },
  emerald: { name: 'Emerald', so: 'Zumurud', hex: '#0B6E4F' },
} satisfies Record<string, Colour>

export type Product = {
  id: string; slug: string; sku: string; name: string; brand: string; cat: Cat; kind: Kind
  price: number; was?: number; colors: Colour[]; sizes: string[]
  /** stock[`${colorIdx}|${size}`][loc] */
  stock: Record<string, Record<Loc, number>>
  rating: number; reviews: number; sold: number; tags: ('new' | 'best' | 'sale' | 'online')[]
  desc: Bi; material: Bi; points: Bi[]
}

type Seed = [name: string, brand: string, cat: Cat, kind: Kind, price: number, was: number | 0, colors: Colour[], sizes: string[], tags: Product['tags'], desc: Bi, material: Bi]
const SEEDS: Seed[] = [
  ['Air Max 270', 'Nike', 'sneakers', 'sneaker', 89, 109, [C.black, C.white, C.red], ['40', '41', '42', '43', '44', '45'], ['best', 'sale'], bi('Sneaker leh barkin hawo weyn oo cidhibta ah — raaxo maalinta oo dhan.', 'Big heel Air unit for all-day bounce and comfort.'), bi('Mesh + TPU, cagta hoose rubber', 'Mesh + TPU upper, rubber outsole')],
  ['Ultraboost 23', 'Adidas', 'sneakers', 'runner', 119, 0, [C.grey, C.black, C.blue], ['40', '41', '42', '43', '44'], ['new'], bi('Kabo orod oo Boost ah, tamar celin ah tallaabo kasta.', 'Boost running shoe that returns energy with every stride.'), bi('Primeknit, Boost, Continental rubber', 'Primeknit, Boost, Continental rubber')],
  ['Stan Smith Classic', 'Adidas', 'sneakers', 'sneaker', 79, 0, [C.white, C.green, C.navy], ['36', '37', '38', '39', '40', '41', '42', '43'], ['best'], bi('Sneaker maqaar cad oo caan ah — wax kasta la socda.', 'The iconic white leather sneaker that goes with everything.'), bi('Maqaar dhab ah', 'Genuine leather')],
  ['Air Force 1 Low', 'Nike', 'sneakers', 'sneaker', 99, 0, [C.white, C.black], ['39', '40', '41', '42', '43', '44', '45'], ['best'], bi('Basketball classic oo hoose, maqaar adag.', 'Low-top basketball classic in crisp leather.'), bi('Maqaar, Air-sole', 'Leather, Air-sole')],
  ['Go Walk 6', 'Skechers', 'sneakers', 'runner', 64, 72, [C.navy, C.grey, C.pink], ['37', '38', '39', '40', '41', '42'], ['sale', 'online'], bi('Socod fudud, Ultra Go cushioning, slip-on.', 'Lightweight walking shoe, Ultra Go cushioning, slip-on.'), bi('Mesh jilicsan', 'Stretch mesh')],
  ['Desert Boot Classic', 'Clarks', 'formal', 'boot', 109, 0, [C.tan, C.brown, C.black], ['40', '41', '42', '43', '44', '45'], ['new'], bi('Desert boot suede ah oo cag-hoosaad crepe leh.', 'Suede desert boot on a natural crepe sole.'), bi('Suede, crepe', 'Suede, crepe sole')],
  ['Oxford Leather Formal', 'Bata', 'formal', 'formal', 69, 0, [C.black, C.brown], ['39', '40', '41', '42', '43', '44'], ['best'], bi('Oxford rasmi ah — aroos, shaqo iyo xaflad.', 'Formal oxford for weddings, office and events.'), bi('Maqaar la nadiifiyay', 'Polished leather')],
  ['Chelsea Boot', 'Clarks', 'formal', 'boot', 94, 115, [C.black, C.brown], ['40', '41', '42', '43', '44'], ['sale'], bi('Chelsea boot leh dhinacyo laastiig ah.', 'Chelsea boot with elastic side gussets.'), bi('Maqaar, cag-hoosaad rubber', 'Leather, rubber sole')],
  ['Loafer Suede', 'Clarks', 'formal', 'formal', 74, 0, [C.navy, C.tan], ['40', '41', '42', '43', '44'], ['online'], bi('Loafer suede jilicsan oo xidhid la\'aan ah.', 'Soft suede loafer, easy slip-on.'), bi('Suede', 'Suede')],
  ['Court Pump Satin', 'Clarks', 'women', 'heel', 54, 62, [C.red, C.black, C.beige], ['36', '37', '38', '39', '40', '41'], ['sale', 'best'], bi('Kabo satin ah oo cidhib dhexdhexaad ah — xaflad iyo shaqo.', 'Satin court pumps with a mid heel for events and office.'), bi('Satin, cidhib 7cm', 'Satin, 7cm heel')],
  ['Block Heel Sandal', 'Bata', 'women', 'sandal', 42, 0, [C.tan, C.black, C.pink], ['36', '37', '38', '39', '40'], ['new'], bi('Sandal cidhib block ah, socod deggan.', 'Block-heel sandal for steady, comfy steps.'), bi('Maqaar artificial', 'Faux leather')],
  ['Wedge Espadrille', 'Bata', 'women', 'heel', 46, 0, [C.beige, C.navy], ['36', '37', '38', '39', '40'], ['online'], bi('Espadrille wedge ah, xagaaga ku habboon.', 'Summer-ready wedge espadrille.'), bi('Canvas, jute', 'Canvas, jute')],
  ['Silk Abaya Premium', 'Al-Haramain', 'modest', 'abaya', 68, 85, [C.black, C.maroon, C.navy, C.emerald], ['S', 'M', 'L', 'XL'], ['best', 'sale'], bi('Cabaayad xariir ah oo tolmo gacan leh, jilicsan oo neecaw leh.', 'Hand-finished silk abaya, soft and breathable.'), bi('Xariir 100%', '100% silk')],
  ['Chiffon Jilbab Set', 'Al-Haramain', 'modest', 'abaya', 49, 0, [C.lilac, C.black, C.beige], ['M', 'L', 'XL'], ['new'], bi('Jilbaab chiffon ah oo laba qaybood ah.', 'Two-piece chiffon jilbab set.'), bi('Chiffon', 'Chiffon')],
  ['Prayer Abaya Black', 'Al-Haramain', 'modest', 'abaya', 39, 0, [C.black, C.grey], ['S', 'M', 'L', 'XL', 'XXL'], ['best'], bi('Cabaayad salaadeed oo fudud, hal xabbo.', 'Easy one-piece prayer abaya.'), bi('Nidha jilicsan', 'Soft nidha')],
  ['Macawiis Premium', 'Hodan Originals', 'men', 'macawiis', 24, 0, [C.blue, C.green, C.maroon], ['Free'], ['best'], bi('Macawiis cudbi ah oo midabyo dhaqameed leh.', 'Cotton macawiis in classic heritage checks.'), bi('Cudbi 100%', '100% cotton')],
  ['Slim Fit Dress Shirt', 'Zara Basics', 'men', 'shirt', 29, 0, [C.white, C.blue, C.black], ['S', 'M', 'L', 'XL', 'XXL'], ['online'], bi('Shaati rasmi ah oo slim fit ah, aan duudduubmin.', 'Non-iron slim-fit dress shirt.'), bi('Cudbi + stretch', 'Cotton + stretch')],
  ['Embroidered Kameez', 'Hodan Originals', 'men', 'kameez', 39, 0, [C.white, C.beige, C.grey], ['M', 'L', 'XL', 'XXL'], ['new'], bi('Kameez tolmo farshaxan leh, dhar khafiif ah.', 'Lightweight kameez with fine embroidery.'), bi('Linen + cudbi', 'Linen + cotton')],
  ['Track Jacket Retro', 'Adidas', 'men', 'jacket', 59, 69, [C.navy, C.black, C.red], ['S', 'M', 'L', 'XL'], ['sale'], bi('Jaakad retro ah oo saddexda xariiq leh.', 'Retro track jacket with the three stripes.'), bi('Polyester tricot', 'Polyester tricot')],
  ['Kids Light-Up Runner', 'Xtep', 'kids', 'kids', 34, 0, [C.blue, C.pink, C.black], ['28', '29', '30', '31', '32', '33'], ['best'], bi('Kabo carruur oo nalal LED leh — velcro fudud.', 'Kids\' runners with LED lights and easy velcro.'), bi('Mesh, LED', 'Mesh, LED')],
  ['Kids School Shoe', 'Bata', 'kids', 'formal', 27, 0, [C.black], ['28', '29', '30', '31', '32', '33', '34'], ['online'], bi('Kabo iskuul oo adag, maqaar la nadiifin karo.', 'Tough school shoe in wipe-clean leather.'), bi('Maqaar', 'Leather')],
  ['Tote Bag Croco', 'Zara Basics', 'bags', 'tote', 46, 0, [C.brown, C.black, C.beige], ['One'], ['best'], bi('Boorso tote ah oo qaab croco leh, gudaha jeebab badan.', 'Croco-embossed tote with multiple inner pockets.'), bi('PU croco', 'Croco PU')],
  ['Crossbody Mini Bag', 'Zara Basics', 'bags', 'bag', 36, 44, [C.red, C.black, C.pink], ['One'], ['sale', 'new'], bi('Boorso yar oo garbaha laga sudho, silsilad dahab ah.', 'Mini crossbody with a gold chain strap.'), bi('PU, silsilad bir ah', 'PU, metal chain')],
  ['Chrono Steel Watch', 'Hodan Originals', 'accessories', 'watch', 129, 149, [C.silver, C.gold, C.black], ['42mm'], ['sale', 'best'], bi('Saacad chronograph ah oo bir ah, biyo-diid 50m.', 'Steel chronograph, water-resistant to 50m.'), bi('Bir aan daxalaysan', 'Stainless steel')],
  ['Aviator Sunglasses', 'Hodan Originals', 'accessories', 'shades', 25, 0, [C.gold, C.black, C.silver], ['One'], ['new'], bi('Muraayad qorrax oo aviator ah, UV400.', 'UV400 aviator sunglasses.'), bi('Bir + polarized', 'Metal + polarized')],
  ['Leather Travel Wallet', 'Hodan Originals', 'accessories', 'wallet', 32, 0, [C.brown, C.black, C.tan], ['One'], ['online'], bi('Boorsada safarka oo maqaar dhab ah, RFID-ilaalin.', 'Genuine leather travel wallet with RFID shield.'), bi('Maqaar dhab ah', 'Genuine leather')],
]

const r = seeded(2612)
const between = (a: number, b: number) => Math.floor(a + r() * (b - a + 1))
export const PRODUCTS: Product[] = SEEDS.map(([name, brand, cat, kind, price, was, colors, sizes, tags, desc, material], i) => {
  const stock: Product['stock'] = {}
  colors.forEach((_, ci) => sizes.forEach((s, si) => {
    const row = {} as Record<Loc, number>
    STOCK_LOCS.forEach((l) => { row[l] = (i % 4 === 0 && si === 1 && l !== 'wh') || (i % 6 === 2 && si === sizes.length - 1) ? 0 : between(0, l === 'wh' ? 24 : 7) })
    stock[`${ci}|${s}`] = row
  }))
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  return {
    id: `P-${String(i + 1).padStart(4, '0')}`, slug, sku: `HF-${brand.slice(0, 3).toUpperCase()}-${1000 + i * 7}`, name, brand, cat, kind, price, was: was || undefined, colors, sizes, stock,
    rating: Math.round((4.3 + r() * 0.7) * 10) / 10, reviews: between(18, 340), sold: between(40, 900), tags, desc, material,
    points: [
      bi('Asal la hubo · rasiid SomBill ah', 'Genuine · SomBill receipt'),
      bi('Beddel cabbir bilaash ah 7 maalmood', 'Free size exchange within 7 days'),
      bi('Ka qaado laan kasta ama la keeno', 'Pick up at any branch or get it delivered'),
    ],
  }
})

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug || p.id === slug)
export const variantStock = (p: Product, ci: number, size: string, loc?: Loc | 'all') => {
  const row = p.stock[`${ci}|${size}`]
  if (!row) return 0
  if (!loc || loc === 'all') return Object.values(row).reduce((a, b) => a + b, 0)
  return row[loc] ?? 0
}
export const productStock = (p: Product) => Object.values(p.stock).reduce((a, row) => a + Object.values(row).reduce((x, y) => x + y, 0), 0)
export const priceSOS = (usd: number) => Math.round((usd * TENANT.rate) / 500) * 500
export const BRANDS = Array.from(new Set(PRODUCTS.map((p) => p.brand)))

/* ───────── reviews ───────── */
export const REVIEWS: { name: string; city: string; stars: number; text: Bi; size: string; fit: 'small' | 'true' | 'large'; hue: number; days: number; verified: boolean }[] = [
  { name: 'Ifrah Cali', city: 'Muqdisho', stars: 5, text: bi('Saacad gudaheed ayaa la ii keenay Hodan. Cabbirku waa sax, tayaduna aad bay u fiican tahay.', 'Delivered to Hodan within an hour. Size is spot on and the quality is excellent.'), size: '42', fit: 'true', hue: 340, days: 2, verified: true },
  { name: 'Abdirahman Nuur', city: 'Hargeysa', stars: 5, text: bi('Zaad ayaan ku bixiyay, isla markiiba SMS iyo rasiid WhatsApp ah ayaa ii yimid.', 'Paid with Zaad and instantly got an SMS and a WhatsApp receipt.'), size: '43', fit: 'true', hue: 24, days: 5, verified: true },
  { name: 'Hamdi Yuusuf', city: 'Garoowe', stars: 4, text: bi('Wax yar ayuu weyn yahay — hal cabbir hoos u dhig. Beddelkuna wuu fududaa.', 'Runs slightly large — go one size down. The exchange was easy.'), size: '39', fit: 'large', hue: 280, days: 9, verified: true },
  { name: 'Mahad Cabdi', city: 'Muqdisho', stars: 5, text: bi('Bakaara ayaan ka qaatay laba saac kadib. Shaqaaluhu aad bay u soo dhaweeyeen.', 'Picked it up at Bakaara two hours later. Staff were very welcoming.'), size: '44', fit: 'true', hue: 200, days: 14, verified: true },
]

/* ───────── sample past orders (customer account) ───────── */
export type OrderStatus = 'placed' | 'paid' | 'packed' | 'out' | 'ready' | 'delivered' | 'cancelled'
export const STATUS_FLOW: { key: OrderStatus; label: Bi }[] = [
  { key: 'placed', label: bi('Dalabka waa la helay', 'Order placed') },
  { key: 'paid', label: bi('Lacagta waa la xaqiijiyay', 'Payment confirmed') },
  { key: 'packed', label: bi('Waa la diyaariyay', 'Packed') },
  { key: 'out', label: bi('Jidka ayuu ku jiraa', 'Out for delivery') },
  { key: 'delivered', label: bi('Waa la gaarsiiyay', 'Delivered') },
]

/* deterministic helpers */
const rr = seeded(99)
export const RIDERS = [
  { name: 'Cabdullahi Xasan', phone: '+252 61 330 2211', bike: 'MQ-2291', rating: 4.9, hue: 210 },
  { name: 'Shuceyb Maxamed', phone: '+252 61 447 9012', bike: 'MQ-1180', rating: 4.8, hue: 150 },
]
export const pickRider = (seed: number) => RIDERS[seed % RIDERS.length]!
export const randInt = (a: number, b: number) => Math.floor(a + rr() * (b - a + 1))
