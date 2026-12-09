import type { Partner } from "@/lib/data/partnero"

export type CatalogCategory = "Bahan Baku" | "Kemasan" | "Peralatan" | "Jasa & Logistik"
export type CatalogFilter = CatalogCategory | "Semua"

export type CatalogProduct = {
  id: number
  name: string
  category: CatalogCategory
  partnerId: number
  price: number
  unit: string
  moq: number
  moqLabel: string
  monthlyCapacity: string
  leadTime: string
  image: string
  addedOrder: number
}

export type CatalogMatch = {
  product: CatalogProduct
  partner: Partner
  score: number
  reasons: string[]
}

export type MatchCriteria = {
  category: CatalogFilter
  city: string
  budget: BudgetValue
}

export const catalogCategories: CatalogCategory[] = ["Bahan Baku", "Kemasan", "Peralatan", "Jasa & Logistik"]

export const catalogCountTabs: { label: CatalogFilter; count: number }[] = [
  { label: "Semua", count: 214 },
  { label: "Bahan Baku", count: 78 },
  { label: "Kemasan", count: 41 },
  { label: "Peralatan", count: 52 },
  { label: "Jasa & Logistik", count: 29 },
]

export const catalogTotalItems = 214

export const budgetOptions = [
  { value: "5", label: "Sampai Rp 5 juta", limit: 5_000_000 },
  { value: "20", label: "Sampai Rp 20 juta", limit: 20_000_000 },
  { value: "50", label: "Sampai Rp 50 juta", limit: 50_000_000 },
  { value: "any", label: "Fleksibel", limit: Number.POSITIVE_INFINITY },
] as const

export type BudgetValue = (typeof budgetOptions)[number]["value"]

export const catalogProducts: CatalogProduct[] = [
  { id: 1, name: "Biji Kopi Arabika Gayo", category: "Bahan Baku", partnerId: 1, price: 185_000, unit: "kg", moq: 50, moqLabel: "50 kg", monthlyCapacity: "2 ton / bulan", leadTime: "7 hari kerja", image: "/catalog/kopi-arabika.png", addedOrder: 6 },
  { id: 2, name: "Gula Aren Organik Bubuk", category: "Bahan Baku", partnerId: 6, price: 32_000, unit: "kg", moq: 25, moqLabel: "25 kg", monthlyCapacity: "1,5 ton / bulan", leadTime: "5 hari kerja", image: "/catalog/gula-aren.png", addedOrder: 5 },
  { id: 3, name: "Kemasan Standing Pouch Kraft", category: "Kemasan", partnerId: 4, price: 1_450, unit: "pcs", moq: 1_000, moqLabel: "1.000 pcs", monthlyCapacity: "120.000 pcs / bulan", leadTime: "14 hari kerja", image: "/catalog/pouch-kraft.png", addedOrder: 4 },
  { id: 4, name: "Botol Kaca 250 ml", category: "Kemasan", partnerId: 3, price: 3_200, unit: "pcs", moq: 500, moqLabel: "500 pcs", monthlyCapacity: "40.000 pcs / bulan", leadTime: "21 hari kerja", image: "/catalog/botol-kaca.png", addedOrder: 3 },
  { id: 5, name: "Mesin Roasting 5 kg", category: "Peralatan", partnerId: 5, price: 48_500_000, unit: "unit", moq: 1, moqLabel: "1 unit", monthlyCapacity: "6 unit / bulan", leadTime: "30 hari kerja", image: "/catalog/mesin-roasting.png", addedOrder: 2 },
  { id: 6, name: "Jasa Distribusi Cold Chain", category: "Jasa & Logistik", partnerId: 2, price: 850_000, unit: "pengiriman", moq: 1, moqLabel: "1 pengiriman", monthlyCapacity: "40 pengiriman / bulan", leadTime: "2 hari kerja", image: "/catalog/cold-chain.png", addedOrder: 1 },
]

const formatRupiah = (amount: number) => `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(amount)}`

export function findCatalogMatches(criteria: MatchCriteria, products: CatalogProduct[], partners: Partner[]): CatalogMatch[] {
  const budgetLimit = budgetOptions.find(option => option.value === criteria.budget)?.limit ?? Number.POSITIVE_INFINITY

  const matches = products.flatMap<CatalogMatch>(product => {
    const partner = partners.find(item => item.id === product.partnerId)
    if (!partner) return []
    if (criteria.category !== "Semua" && product.category !== criteria.category) return []

    const reasons: string[] = []
    let score = 25 + Math.round(partner.performance / 10)

    if (criteria.category === "Semua") {
      score += 10
    } else {
      score += 25
      reasons.push(`Sesuai kebutuhan ${product.category}`)
    }

    if (criteria.city === "Semua") {
      score += 10
    } else if (partner.city === criteria.city) {
      score += 20
      reasons.push(`Berlokasi di ${partner.city}`)
    }

    const firstOrderValue = product.price * product.moq
    if (firstOrderValue <= budgetLimit) {
      score += 15
      reasons.push(`Estimasi pesanan awal ${formatRupiah(firstOrderValue)} sesuai anggaran`)
    }

    reasons.push(`Performa mitra ${partner.performance}/100`)
    return [{ product, partner, score: Math.min(99, score), reasons }]
  })

  return matches.sort((a, b) => b.score - a.score).slice(0, 3)
}
