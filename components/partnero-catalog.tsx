"use client"

import { useMemo, useState } from "react"
import { ChevronDown, Plus, Sparkles } from "lucide-react"
import type { Contract, Partner } from "@/lib/data/partnero"
import { catalogCountTabs, catalogProducts, catalogTotalItems, type CatalogFilter, type CatalogProduct } from "@/lib/data/catalog"
import { CatalogMatchingDialog } from "@/components/partnero-catalog-matching"
import { formatCurrency } from "@/components/partnero-ui"
import "@/components/partnero-catalog.css"

const sortOptions = [
  { value: "newest", label: "Terbaru" },
  { value: "price-asc", label: "Harga terendah" },
  { value: "price-desc", label: "Harga tertinggi" },
  { value: "name", label: "Nama A–Z" },
] as const

type SortValue = (typeof sortOptions)[number]["value"]

function sortProducts(items: CatalogProduct[], sort: SortValue) {
  return [...items].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price
    if (sort === "price-desc") return b.price - a.price
    if (sort === "name") return a.name.localeCompare(b.name, "id")
    return b.addedOrder - a.addedOrder
  })
}

export function CatalogScreen({ partners, contracts, onPartnerOpen, onOpenMessages, onAddProduct }: {
  partners: Partner[]
  contracts: Contract[]
  onPartnerOpen: (partner: Partner) => void
  onOpenMessages: (partnerId?: number) => void
  onAddProduct: () => void
}) {
  const [filter, setFilter] = useState<CatalogFilter>("Semua")
  const [sort, setSort] = useState<SortValue>("newest")
  const [selectedId, setSelectedId] = useState(catalogProducts[0].id)
  const [matchingOpen, setMatchingOpen] = useState(false)

  const visibleProducts = useMemo(() => {
    const filtered = filter === "Semua" ? catalogProducts : catalogProducts.filter(product => product.category === filter)
    return sortProducts(filtered, sort)
  }, [filter, sort])

  const selected = catalogProducts.find(product => product.id === selectedId) ?? catalogProducts[0]
  const selectedPartner = partners.find(partner => partner.id === selected.partnerId)
  const activeUsage = contracts.filter(contract => contract.partnerId === selected.partnerId && contract.status === "Aktif")

  return <section className="catalog-page" aria-labelledby="catalog-title">
    <header className="catalog-header">
      <div>
        <h1 id="catalog-title">Katalog Produk {"&"} Layanan</h1>
        <p>{catalogTotalItems} item · {partners.length} mitra</p>
      </div>
      <div className="catalog-actions">
        <button className="catalog-secondary-button" type="button" onClick={() => setMatchingOpen(true)}><Sparkles size={16} aria-hidden="true" />AI Matching</button>
        <button className="catalog-primary-button" type="button" onClick={onAddProduct}><Plus size={16} aria-hidden="true" />Tambah Produk</button>
      </div>
    </header>

    <div className="catalog-toolbar">
      <div className="catalog-tabs" role="group" aria-label="Filter kategori">
        {catalogCountTabs.map(tab => <button key={tab.label} className="catalog-tab" type="button" aria-pressed={filter === tab.label} onClick={() => setFilter(tab.label)}>{tab.label}<span>{tab.count}</span></button>)}
      </div>
      <label className="catalog-sort"><span>Urutkan</span><span className="catalog-select-wrap"><select value={sort} onChange={event => setSort(event.target.value as SortValue)}>{sortOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown size={15} aria-hidden="true" /></span></label>
    </div>

    <div className="catalog-layout">
      <div className="catalog-grid-area">
        {visibleProducts.length === 0
          ? <div className="catalog-empty"><strong>Belum ada produk pada kategori ini.</strong></div>
          : <ul className="catalog-grid">{visibleProducts.map(product => <li key={product.id}><ProductCard product={product} partner={partners.find(item => item.id === product.partnerId)} selected={product.id === selected.id} onSelect={() => setSelectedId(product.id)} /></li>)}</ul>}
      </div>
      <ProductDetail product={selected} partner={selectedPartner} usage={activeUsage} onPartnerOpen={onPartnerOpen} onOpenMessages={onOpenMessages} />
    </div>

    {matchingOpen && <CatalogMatchingDialog products={catalogProducts} partners={partners} onClose={() => setMatchingOpen(false)} onSelect={productId => { setFilter("Semua"); setSelectedId(productId); setMatchingOpen(false) }} />}
  </section>
}

function ProductCard({ product, partner, selected, onSelect }: { product: CatalogProduct; partner?: Partner; selected: boolean; onSelect: () => void }) {
  return <button className="catalog-card" type="button" aria-pressed={selected} onClick={onSelect}>
    <span className="catalog-card-image"><img src={product.image} alt="" loading="lazy" /></span>
    <span className="catalog-card-body">
      <span className="catalog-card-name">{product.name}</span>
      <span className="catalog-card-supplier">{partner?.name ?? "Mitra"} · {product.category}</span>
      <span className="catalog-card-foot">
        <span className="catalog-price">{formatCurrency(product.price)} / {product.unit}</span>
        <span className="catalog-city">{partner?.city ?? "Belum diisi"}</span>
      </span>
    </span>
  </button>
}

function ProductDetail({ product, partner, usage, onPartnerOpen, onOpenMessages }: {
  product: CatalogProduct
  partner?: Partner
  usage: Contract[]
  onPartnerOpen: (partner: Partner) => void
  onOpenMessages: (partnerId?: number) => void
}) {
  const specs = [
    { label: "Harga", value: `${formatCurrency(product.price)} / ${product.unit}` },
    { label: "MOQ", value: product.moqLabel },
    { label: "Kapasitas bulanan", value: product.monthlyCapacity },
    { label: "Lead time", value: product.leadTime },
  ]

  return <aside className="catalog-detail" aria-label="Detail produk terpilih">
    <img className="catalog-detail-image" src={product.image} alt={`Foto ${product.name}`} />
    <div className="catalog-detail-body">
      <p className="catalog-detail-category">{product.category}</p>
      <h2>{product.name}</h2>
      <p className="catalog-detail-supplier">{partner?.name ?? "Mitra"} · {partner?.city ?? "Belum diisi"}</p>
      <dl className="catalog-specs">{specs.map(spec => <div key={spec.label}><dt>{spec.label}</dt><dd>{spec.value}</dd></div>)}</dl>
      <div className="catalog-usage">
        <h3>Riwayat penggunaan</h3>
        {usage.length > 0
          ? <><p className="catalog-usage-status">Dipakai pada {usage.length} kontrak aktif</p><ul>{usage.map(contract => <li key={contract.id}>{contract.title}</li>)}</ul></>
          : <p>Belum dipakai pada kontrak aktif.</p>}
      </div>
      <div className="catalog-detail-actions">
        <button className="catalog-secondary-button" type="button" disabled={!partner} onClick={() => { if (partner) onPartnerOpen(partner) }}>Profil Mitra</button>
        <button className="catalog-primary-button" type="button" onClick={() => onOpenMessages(product.partnerId)}>Ajukan Kerja Sama</button>
      </div>
    </div>
  </aside>
}
