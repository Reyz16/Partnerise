"use client"

import { useState, type FormEvent } from "react"
import { Sparkles, X } from "lucide-react"
import type { Partner } from "@/lib/data/partnero"
import { budgetOptions, catalogCategories, findCatalogMatches, type BudgetValue, type CatalogFilter, type CatalogMatch, type CatalogProduct } from "@/lib/data/catalog"

export function CatalogMatchingDialog({ products, partners, onClose, onSelect }: {
  products: CatalogProduct[]
  partners: Partner[]
  onClose: () => void
  onSelect: (productId: number) => void
}) {
  const cities = Array.from(new Set(partners.map(partner => partner.city))).sort((a, b) => a.localeCompare(b, "id"))
  const [category, setCategory] = useState<CatalogFilter>("Semua")
  const [city, setCity] = useState("Semua")
  const [budget, setBudget] = useState<BudgetValue>("any")
  const [results, setResults] = useState<CatalogMatch[] | null>(null)

  const runMatching = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setResults(findCatalogMatches({ category, city, budget }, products, partners))
  }

  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="modal-card catalog-match-card" role="dialog" aria-modal="true" aria-labelledby="catalog-match-title" onKeyDown={event => { if (event.key === "Escape") onClose() }} tabIndex={-1}>
      <div className="modal-heading"><span className="modal-icon"><Sparkles size={16} aria-hidden="true" /></span><button className="modal-close" type="button" aria-label="Tutup dialog" onClick={onClose}><X size={18} /></button></div>
      <h2 id="catalog-match-title">AI Matching</h2>
      <p className="modal-subtitle">Pilih kebutuhan, lokasi, dan anggaran. Kami tampilkan produk dan mitra yang paling sesuai.</p>
      <form onSubmit={runMatching}>
        <label>Kategori kebutuhan<select value={category} onChange={event => setCategory(event.target.value as CatalogFilter)}>{(["Semua", ...catalogCategories] as CatalogFilter[]).map(item => <option key={item} value={item}>{item === "Semua" ? "Semua kategori" : item}</option>)}</select></label>
        <label>Lokasi mitra<select value={city} onChange={event => setCity(event.target.value)}><option value="Semua">Semua kota</option>{cities.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
        <label>Estimasi anggaran pesanan awal<select value={budget} onChange={event => setBudget(event.target.value as BudgetValue)}>{budgetOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
        <div className="modal-actions"><button className="outline-button" type="button" onClick={onClose}>Tutup</button><button className="button-primary" type="submit">Cari kecocokan</button></div>
      </form>
      {results && <div className="catalog-match-results" aria-live="polite">
        {results.length === 0
          ? <p className="catalog-match-empty">Belum ada produk yang cocok. Ubah kategori atau anggaran.</p>
          : results.map(match => <article key={match.product.id} className="catalog-match-item">
            <div className="catalog-match-top">
              <div><strong>{match.product.name}</strong><span className="catalog-match-partner">{match.partner.name} · {match.partner.city}</span></div>
              <span className="catalog-match-score">{match.score}% Cocok</span>
            </div>
            <span className="catalog-match-meter" aria-hidden="true"><i style={{ width: `${match.score}%` }} /></span>
            <ul>{match.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul>
            <button className="outline-button" type="button" onClick={() => onSelect(match.product.id)}>Lihat produk</button>
          </article>)}
        {results.length > 0 && <p className="catalog-match-note">Skor dihitung dari kesesuaian kategori, lokasi, anggaran, dan performa mitra.</p>}
      </div>}
    </section>
  </div>
}
