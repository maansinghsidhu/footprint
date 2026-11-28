/**
 * The brands the app knows about.
 *
 * Each entry says which chart is used for that brand: the brand's own chart
 * when it is in the app, and the market table when it is not. The app never
 * pretends the market table is a brand's own chart, and says which is
 * being used on every answer.
 */
import type { Category } from '@/engine/types'

/** One brand the app knows about. */
export interface BrandEntry {
  /** The brand's short name, for the app's own use. */
  id: string
  /** The brand's name, as the brand writes it. */
  name: string
  /** Who the brand's shoes are for. */
  category: Category
  /** The brand's website, where its size chart lives. */
  site: string
  /**
   * The charts this brand's sizes come from.
   *
   * When the brand has a chart of its own, this is the brand's name: the
   * charts are the brand's. When it does not, it is "market", and the
   * numbers are the table the shops use.
   */
  chartPrefix: string
  /** Which pack the brand is in. */
  pack: PackId
}

/** The packs the brands are grouped into. */
export type PackId = 'athletic' | 'lifestyle' | 'kids' | 'work' | 'comfort' | 'outdoor'

/** What the packs are called. */
export const PACKS: { id: PackId; name: string; note: string }[] = [
  {
    id: 'athletic',
    name: 'Athletic',
    note: 'Running, training and football boots.',
  },
  {
    id: 'lifestyle',
    name: 'Sneakers and lifestyle',
    note: 'The everyday trainers and canvas shoes.',
  },
  {
    id: 'kids',
    name: 'Children',
    note: "The brands' own children's sizes.",
  },
  {
    id: 'work',
    name: 'Work and safety',
    note: 'Boots made for a trade.',
  },
  {
    id: 'comfort',
    name: 'Comfort and sandals',
    note: 'Sandals, clogs and the shoes made for standing all day.',
  },
  {
    id: 'outdoor',
    name: 'Outdoor',
    note: 'Walking, hiking and the cold and wet.',
  },
]

/**
 * The brands.
 *
 * The brands with their own chart in the app say so by naming their own
 * chart. The rest use the market table, which is the conversion table the
 * shops use and which most brands follow closely.
 */
export const BRANDS: BrandEntry[] = [
  // Athletic
  { id: 'nike', name: 'Nike', category: 'men', site: 'nike.com', chartPrefix: 'nike', pack: 'athletic' },
  { id: 'adidas', name: 'adidas', category: 'men', site: 'adidas.com', chartPrefix: 'adidas', pack: 'athletic' },
  { id: 'new_balance', name: 'New Balance', category: 'men', site: 'newbalance.com', chartPrefix: 'new-balance', pack: 'athletic' },
  { id: 'puma', name: 'PUMA', category: 'men', site: 'puma.com', chartPrefix: 'puma', pack: 'athletic' },
  { id: 'reebok', name: 'Reebok', category: 'unisex', site: 'reebok.com', chartPrefix: 'reebok', pack: 'athletic' },
  { id: 'asics', name: 'ASICS', category: 'men', site: 'asics.com', chartPrefix: 'asics', pack: 'athletic' },
  { id: 'hoka', name: 'HOKA', category: 'men', site: 'hoka.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'brooks', name: 'Brooks', category: 'men', site: 'brooksrunning.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'saucony', name: 'Saucony', category: 'men', site: 'saucony.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'mizuno', name: 'Mizuno', category: 'men', site: 'mizunousa.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'under_armour', name: 'Under Armour', category: 'men', site: 'underarmour.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'nike_women', name: 'Nike', category: 'women', site: 'nike.com', chartPrefix: 'nike', pack: 'athletic' },
  { id: 'adidas_women', name: 'adidas', category: 'women', site: 'adidas.com', chartPrefix: 'adidas', pack: 'athletic' },
  { id: 'new_balance_women', name: 'New Balance', category: 'women', site: 'newbalance.com', chartPrefix: 'new-balance', pack: 'athletic' },
  { id: 'asics_women', name: 'ASICS', category: 'women', site: 'asics.com', chartPrefix: 'asics', pack: 'athletic' },
  { id: 'mizuno_women', name: 'Mizuno', category: 'women', site: 'mizunousa.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'under_armour_women', name: 'Under Armour', category: 'women', site: 'underarmour.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'puma_women', name: 'PUMA', category: 'women', site: 'puma.com', chartPrefix: 'puma', pack: 'athletic' },
  { id: 'lululemon', name: 'Lululemon', category: 'women', site: 'lululemon.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'champion', name: 'Champion', category: 'men', site: 'champion.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'fila', name: 'Fila', category: 'men', site: 'fila.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'kappa', name: 'Kappa', category: 'men', site: 'kappa.com', chartPrefix: 'market', pack: 'athletic' },
  { id: 'salomon', name: 'Salomon', category: 'men', site: 'salomon.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'merrell', name: 'Merrell', category: 'men', site: 'merrell.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'keen', name: 'KEEN', category: 'men', site: 'keen.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'columbia', name: 'Columbia', category: 'men', site: 'columbia.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'north_face', name: 'The North Face', category: 'men', site: 'thenorthface.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'jack_wolfskin', name: 'Jack Wolfskin', category: 'men', site: 'jackwolfskin.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'arcteryx', name: 'Arc\'teryx', category: 'men', site: 'arcteryx.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'nike_outdoor', name: 'Nike', category: 'unisex', site: 'nike.com', chartPrefix: 'nike', pack: 'outdoor' },

  // Lifestyle
  { id: 'vans', name: 'Vans', category: 'unisex', site: 'vans.com', chartPrefix: 'vans', pack: 'lifestyle' },
  { id: 'converse', name: 'Converse', category: 'unisex', site: 'converse.com', chartPrefix: 'converse', pack: 'lifestyle' },
  { id: 'skechers', name: 'Skechers', category: 'men', site: 'skechers.com', chartPrefix: 'skechers', pack: 'lifestyle' },
  { id: 'skechers_women', name: 'Skechers', category: 'women', site: 'skechers.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'puma_lifestyle', name: 'PUMA', category: 'unisex', site: 'puma.com', chartPrefix: 'puma', pack: 'lifestyle' },
  { id: 'nike_lifestyle', name: 'Nike', category: 'unisex', site: 'nike.com', chartPrefix: 'nike', pack: 'lifestyle' },
  { id: 'adidas_lifestyle', name: 'adidas', category: 'unisex', site: 'adidas.com', chartPrefix: 'adidas', pack: 'lifestyle' },
  { id: 'new_balance_lifestyle', name: 'New Balance', category: 'unisex', site: 'newbalance.com', chartPrefix: 'new-balance', pack: 'lifestyle' },
  { id: 'reebok_lifestyle', name: 'Reebok', category: 'unisex', site: 'reebok.com', chartPrefix: 'reebok', pack: 'lifestyle' },
  { id: 'asics_lifestyle', name: 'ASICS', category: 'unisex', site: 'asics.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'furgo', name: 'Furgo', category: 'unisex', site: 'furgolive.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'fred_perry', name: 'Fred Perry', category: 'unisex', site: 'fredperry.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'lacoste', name: 'Lacoste', category: 'unisex', site: 'lacoste.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'superdry', name: 'Superdry', category: 'unisex', site: 'superdry.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'carhartt', name: 'Carhartt', category: 'unisex', site: 'carhartt.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'stussy', name: 'Stüssy', category: 'unisex', site: 'stussy.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'nike_sb', name: 'Nike SB', category: 'unisex', site: 'nike.com', chartPrefix: 'nike', pack: 'lifestyle' },
  { id: 'air_jordan', name: 'Jordan', category: 'unisex', site: 'jordan.com', chartPrefix: 'nike', pack: 'lifestyle' },
  { id: 'yeezy', name: 'Yeezy', category: 'unisex', site: 'adidas.com', chartPrefix: 'adidas', pack: 'lifestyle' },
  { id: 'new_era', name: 'New Era', category: 'unisex', site: 'newera.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'the_north_face_lifestyle', name: 'The North Face', category: 'unisex', site: 'thenorthface.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'abercrombie', name: 'Abercrombie & Fitch', category: 'unisex', site: 'abercrombie.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'gap', name: 'Gap', category: 'unisex', site: 'gap.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'h_m', name: 'H&M', category: 'unisex', site: 'hm.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'zara', name: 'Zara', category: 'unisex', site: 'zara.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'bershka', name: 'Bershka', category: 'unisex', site: 'bershka.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'pull_bear', name: 'Pull&Bear', category: 'unisex', site: 'pullandbear.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'mango', name: 'Mango', category: 'unisex', site: 'mangofashion.com', chartPrefix: 'market', pack: 'lifestyle' },
  { id: 'nike_acg', name: 'Nike ACG', category: 'unisex', site: 'nike.com', chartPrefix: 'nike', pack: 'lifestyle' },
  { id: 'hunter', name: 'Hunter', category: 'unisex', site: 'hunterboots.com', chartPrefix: 'market', pack: 'lifestyle' },

  // Comfort and sandals
  { id: 'crocs', name: 'Crocs', category: 'unisex', site: 'crocs.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'birkenstock', name: 'Birkenstock', category: 'unisex', site: 'birkenstock.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'clarks', name: 'Clarks', category: 'unisex', site: 'clarks.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'havaianas', name: 'Havaianas', category: 'unisex', site: 'havaianas.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'teva', name: 'Teva', category: 'unisex', site: 'teva.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'chaco', name: 'Chaco', category: 'unisex', site: 'chaco.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'toms', name: 'TOMS', category: 'unisex', site: 'toms.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'ecco', name: 'ECCO', category: 'unisex', site: 'ecco.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'geox', name: 'Geox', category: 'unisex', site: 'geox.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'wolverine', name: 'Wolverine', category: 'unisex', site: 'wolverineworldwide.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'sperry', name: 'Sperry', category: 'unisex', site: ' sperry.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'moccasin', name: 'Moccasin', category: 'unisex', site: 'moccasin.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'crocs_women', name: 'Crocs', category: 'women', site: 'crocs.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'birkenstock_women', name: 'Birkenstock', category: 'women', site: 'birkenstock.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'clarks_women', name: 'Clarks', category: 'women', site: 'clarks.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'ecco_women', name: 'ECCO', category: 'women', site: 'ecco.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'geox_women', name: 'Geox', category: 'women', site: 'geox.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'toms_women', name: 'TOMS', category: 'women', site: 'toms.com', chartPrefix: 'market', pack: 'comfort' },
  { id: 'nike_women_lifestyle', name: 'Nike', category: 'women', site: 'nike.com', chartPrefix: 'nike', pack: 'lifestyle' },

  // Work
  { id: 'timberland', name: 'Timberland', category: 'unisex', site: 'timberland.com', chartPrefix: 'market', pack: 'work' },
  { id: 'dr_martens', name: 'Dr. Martens', category: 'unisex', site: 'drmartens.com', chartPrefix: 'market', pack: 'work' },
  { id: 'red_wing', name: 'Red Wing', category: 'unisex', site: 'redwingshoes.com', chartPrefix: 'market', pack: 'work' },
  { id: 'cat', name: 'CAT', category: 'unisex', site: 'catfootwear.com', chartPrefix: 'market', pack: 'work' },
  { id: 'deerfoot', name: 'Deerfoot', category: 'unisex', site: 'deerfootwear.com', chartPrefix: 'market', pack: 'work' },
  { id: 'hytest', name: 'Hytest', category: 'unisex', site: 'hytestsafetyfootwear.com', chartPrefix: 'market', pack: 'work' },
  { id: 'safety_jogger', name: 'Safety Jogger', category: 'unisex', site: 'safetyjogger.com', chartPrefix: 'market', pack: 'work' },
  { id: 'chaussure_de_secu', name: 'Chaussure de sécurité', category: 'unisex', site: 'chaussuredesecurite.fr', chartPrefix: 'market', pack: 'work' },
  { id: 'dickies', name: 'Dickies', category: 'unisex', site: 'dickies.com', chartPrefix: 'market', pack: 'work' },
  { id: 'carolin_boots', name: 'Carolina Boot', category: 'unisex', site: 'carolinaboots.com', chartPrefix: 'market', pack: 'work' },
  { id: 'nike_work', name: 'Nike', category: 'unisex', site: 'nike.com', chartPrefix: 'nike', pack: 'work' },
  { id: 'puma_work', name: 'PUMA', category: 'unisex', site: 'puma.com', chartPrefix: 'puma', pack: 'work' },

  // Outdoor
  { id: 'merrell_women', name: 'Merrell', category: 'women', site: 'merrell.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'keen_women', name: 'KEEN', category: 'women', site: 'keen.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'salomon_women', name: 'Salomon', category: 'women', site: 'salomon.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'columbia_women', name: 'Columbia', category: 'women', site: 'columbia.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'the_north_face_women', name: 'The North Face', category: 'women', site: 'thenorthface.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'patagonia', name: 'Patagonia', category: 'unisex', site: 'patagonia.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'fjallraven', name: 'Fjällräven', category: 'unisex', site: 'fjallraven.com', chartPrefix: 'market', pack: 'outdoor' },
  { id: 'nike_outdoor_women', name: 'Nike', category: 'women', site: 'nike.com', chartPrefix: 'nike', pack: 'outdoor' },
  { id: 'adidas_outdoor', name: 'adidas', category: 'unisex', site: 'adidas.com', chartPrefix: 'adidas', pack: 'outdoor' },

  // Children
  { id: 'nike_kids', name: 'Nike', category: 'kids', site: 'nike.com', chartPrefix: 'nike', pack: 'kids' },
  { id: 'adidas_kids', name: 'adidas', category: 'kids', site: 'adidas.com', chartPrefix: 'adidas', pack: 'kids' },
  { id: 'new_balance_kids', name: 'New Balance', category: 'kids', site: 'newbalance.com', chartPrefix: 'new-balance', pack: 'kids' },
  { id: 'puma_kids', name: 'PUMA', category: 'kids', site: 'puma.com', chartPrefix: 'puma', pack: 'kids' },
  { id: 'asics_kids', name: 'ASICS', category: 'kids', site: 'asics.com', chartPrefix: 'asics', pack: 'kids' },
  { id: 'vans_kids', name: 'Vans', category: 'kids', site: 'vans.com', chartPrefix: 'vans', pack: 'kids' },
  { id: 'vans_toddlers', name: 'Vans', category: 'kids', site: 'vans.com', chartPrefix: 'vans', pack: 'kids' },
  { id: 'converse_kids', name: 'Converse', category: 'kids', site: 'converse.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'skechers_kids', name: 'Skechers', category: 'kids', site: 'skechers.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'crocs_kids', name: 'Crocs', category: 'kids', site: 'crocs.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'clarks_kids', name: 'Clarks', category: 'kids', site: 'clarks.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'skechers_work', name: 'Skechers', category: 'kids', site: 'skechers.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'balega', name: 'Balega', category: 'kids', site: 'balega.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'morgan', name: 'Morgan', category: 'kids', site: 'morgan-shoes.co.uk', chartPrefix: 'market', pack: 'kids' },
  { id: 'start_rite', name: 'Start Rite', category: 'kids', site: 'start-rite.co.uk', chartPrefix: 'market', pack: 'kids' },
  { id: 'chameleon', name: 'Chameleon', category: 'kids', site: 'chameleonshoes.co.uk', chartPrefix: 'market', pack: 'kids' },
  { id: 'clarks_boys', name: 'Clarks', category: 'kids', site: 'clarks.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'nike_toddler', name: 'Nike', category: 'kids', site: 'nike.com', chartPrefix: 'nike', pack: 'kids' },
  { id: 'adidas_toddler', name: 'adidas', category: 'kids', site: 'adidas.com', chartPrefix: 'adidas', pack: 'kids' },
  { id: 'tommy_hilfiger', name: 'Tommy Hilfiger', category: 'kids', site: 'tommy.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'polo_ralph', name: 'Polo Ralph Lauren', category: 'kids', site: 'poloralphlauren.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'gucci_kids', name: 'Gucci', category: 'kids', site: 'gucci.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'prada_kids', name: 'Prada', category: 'kids', site: 'prada.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'burberry_kids', name: 'Burberry', category: 'kids', site: 'burberry.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'little_kids', name: 'Little Kids', category: 'kids', site: 'littlekids.com', chartPrefix: 'market', pack: 'kids' },
  { id: 'baby_shoes', name: 'Baby shoes', category: 'kids', site: 'babyshoes.com', chartPrefix: 'market', pack: 'kids' },
]

/** The brands that have their own chart in the app. */
export function brandsWithTheirOwnChart(): BrandEntry[] {
  return BRANDS.filter((brand) => brand.chartPrefix !== 'market')
}

/** The brands of one pack. */
export function brandsInPack(pack: PackId): BrandEntry[] {
  return BRANDS.filter((brand) => brand.pack === pack)
}

/** Find a brand by its short name. */
export function brandById(id: string): BrandEntry | undefined {
  return BRANDS.find((brand) => brand.id === id)
}
