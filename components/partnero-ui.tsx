import type { ReactNode } from "react"
import { ArrowRight, ChevronLeft, ChevronRight, FileText, Search, Shirt, ShoppingBag, Sparkles, Users, Utensils } from "lucide-react"
import type { Contract, Partner, PartnerStatus } from "@/lib/data/partnero"
import { Skeleton } from "@/components/ui/skeleton"

export const formatCurrency = (amount: number) => `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(amount)}`
export const formatDate = (value: string) => new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`))

export function PartnerAvatar({ partner, small = false }: { partner: Pick<Partner, "category" | "color">; small?: boolean }) {
  const avatarImage = partner.category === "F&B" ? "/avatars/attached-fnb-brand.png" : partner.category === "Retail" ? "/avatars/attached-retail-shop.png" : partner.category === "Hospitality" ? "/avatars/attached-storefront.png" : undefined
  const Mark = partner.category === "Fashion" ? Shirt : partner.category === "Beauty" ? Sparkles : ShoppingBag
  return <span className={`partner-avatar ${partner.color} ${small ? "avatar-small" : ""}`} aria-hidden="true">{avatarImage ? <img src={avatarImage} alt="" /> : <Mark size={small ? 15 : 19} strokeWidth={1.8} />}</span>
}

export function StatusPill({ status }: { status: string }) {
  const style = status === "Aktif" || status === "Disetujui" ? "status-active" : status === "Tidak aktif" || status === "Ditolak" ? "status-inactive" : "status-pending"
  return <span className={`status-pill ${style}`}><span aria-hidden="true" />{status}</span>
}

export function SectionHeading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="section-heading"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>
}

export function MetricCard({ title, value, helper, icon, tone = "mint-icon", onClick }: { title: string; value: string; helper?: string; icon: ReactNode; tone?: string; onClick?: () => void }) {
  const content = <><div className="metric-top"><span>{title}</span><span className={`metric-icon ${tone}`}>{icon}</span></div><div className="metric-value">{value}</div>{helper && <div className="metric-foot"><span>{helper}</span>{onClick && <span className="metric-action">Tinjau <ArrowRight size={14} /></span>}</div>}</>
  return onClick ? <button className="metric-card metric-card-action" type="button" onClick={onClick}>{content}</button> : <article className="metric-card">{content}</article>
}

export function LoadingCards() {
  return <div className="metric-grid" role="status" aria-label="Memuat data kemitraan"><Skeleton className="h-[124px] rounded-[10px]" /><Skeleton className="h-[124px] rounded-[10px]" /><Skeleton className="h-[124px] rounded-[10px]" /><Skeleton className="h-[124px] rounded-[10px]" /></div>
}

export function ErrorNotice({ onRetry, message = "Data belum dapat dimuat." }: { onRetry: () => void; message?: string }) {
  return <div className="empty-state error-state" role="alert"><FileText size={22} /><strong>{message}</strong><span>Periksa koneksi lalu coba muat ulang.</span><button className="outline-button" type="button" onClick={onRetry}>Muat ulang</button></div>
}

export function EmptyPartners({ onAdd }: { onAdd: () => void }) {
  return <div className="empty-state"><Users size={24} /><strong>Belum ada mitra yang cocok. Ubah filter atau tambah mitra.</strong><button className="button-primary" type="button" onClick={onAdd}>Tambah mitra</button></div>
}

export function PartnerRecords({ partners, onOpen, onAddPartner }: { partners: Partner[]; onOpen: (partner: Partner) => void; onAddPartner?: () => void }) {
  if (partners.length === 0) return <div className="empty-state"><Users size={24} /><strong>Belum ada mitra yang cocok. Ubah filter atau tambah mitra.</strong>{onAddPartner && <button className="button-primary" type="button" onClick={onAddPartner}>Tambah mitra</button>}</div>
  return <>
    <div className="table-scroll desktop-records"><table className="partner-table"><thead><tr><th>MITRA</th><th>KATEGORI</th><th>STATUS</th><th>KONTRAK</th><th>KECOCOKAN</th><th>PERFORMA</th></tr></thead><tbody>{partners.map(partner => <tr key={partner.id} className="clickable-row" onClick={() => onOpen(partner)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpen(partner) } }} tabIndex={0} aria-label={`Buka detail ${partner.name}`}><td><span className="partner-cell"><PartnerAvatar partner={partner} small /><span className="partner-info"><strong>{partner.name}</strong><small>{partner.city}</small></span></span></td><td>{partner.category}</td><td><StatusPill status={partner.status} /></td><td>{partner.contracts}</td><td><span className="match-score"><strong>{partner.matchScore}%</strong><span className="match-meter" aria-label={`Skor kecocokan ${partner.matchScore}%`}><i style={{ width: `${partner.matchScore}%` }} /></span></span></td><td>{partner.performance}</td></tr>)}</tbody></table></div>
    <div className="mobile-records">{partners.map(partner => <button key={partner.id} className="record-card" type="button" onClick={() => onOpen(partner)}><span className="record-card-top"><PartnerAvatar partner={partner} small /><span className="partner-info"><strong>{partner.name}</strong><small>{partner.city} · {partner.category}</small></span><StatusPill status={partner.status} /></span><span className="record-card-meta"><span className="record-match">Kecocokan <strong>{partner.matchScore}%</strong><span className="match-meter"><i style={{ width: `${partner.matchScore}%` }} /></span></span><span>Performa <strong>{partner.performance}</strong></span><span>Kontrak <strong>{partner.contracts}</strong></span></span></button>)}</div>
  </>
}

export function ContractRecords({ contracts, partners, onOpen, onCreateContract }: { contracts: Contract[]; partners: Partner[]; onOpen: (contract: Contract) => void; onCreateContract?: () => void }) {
  if (contracts.length === 0) return <div className="empty-state"><FileText size={24} /><strong>Belum ada kontrak pada filter ini.</strong>{onCreateContract && <button className="button-primary" type="button" onClick={onCreateContract}>Buat kontrak</button>}</div>
  return <>
    <div className="table-scroll desktop-records"><table className="partner-table contract-table"><thead><tr><th>KONTRAK</th><th>MITRA</th><th>MULAI</th><th>BERAKHIR</th><th>NILAI</th><th>STATUS</th></tr></thead><tbody>{contracts.map(contract => { const partner = partners.find(item => item.id === contract.partnerId); return <tr key={contract.id} className="clickable-row" tabIndex={0} onClick={() => onOpen(contract)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpen(contract) } }}><td><span className="contract-title"><strong>{contract.title}</strong><small>{contract.id}</small></span></td><td>{partner?.name ?? "Mitra"}</td><td>{formatDate(contract.startDate)}</td><td>{formatDate(contract.endDate)}</td><td><strong>{formatCurrency(contract.amount)}</strong></td><td><StatusPill status={contract.status} /></td></tr> })}</tbody></table></div>
    <div className="mobile-records">{contracts.map(contract => { const partner = partners.find(item => item.id === contract.partnerId); return <button key={contract.id} className="record-card contract-record" type="button" onClick={() => onOpen(contract)}><span className="record-card-top"><span className="contract-icon"><FileText size={18} /></span><span className="partner-info"><strong>{contract.title}</strong><small>{partner?.name ?? "Mitra"} · {contract.id}</small></span><StatusPill status={contract.status} /></span><span className="record-card-meta"><span>Nilai <strong>{formatCurrency(contract.amount)}</strong></span><span>Berakhir <strong>{formatDate(contract.endDate)}</strong></span></span></button> })}</div>
  </>
}

export function SearchInput({ value, onChange, label = "Cari mitra" }: { value: string; onChange: (value: string) => void; label?: string }) {
  return <label className="search-box"><Search size={16} aria-hidden="true" /><input aria-label={label} value={value} onChange={event => onChange(event.target.value)} placeholder="Cari nama usaha atau kota" /></label>
}

export function Pagination({ start, end, total, page, onPage }: { start: number; end: number; total: number; page: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / 8))
  return <div className="table-pagination"><span>Menampilkan <strong>{start}–{end} dari {total}</strong></span><div><button type="button" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeft size={15} /></button><span>Halaman {page} dari {pages}</span><button type="button" aria-label="Halaman berikutnya" disabled={page >= pages} onClick={() => onPage(page + 1)}><ChevronRight size={15} /></button></div></div>
}
