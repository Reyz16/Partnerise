"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, Check, FileText, Filter, Heart, Mail, MessageSquare, Plus, Search, Settings2, ShieldCheck, Sparkles, Sprout, Users, X } from "lucide-react"
import { useMemo, useState } from "react"
import type { FormEvent, ReactNode } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import type { Contract, ConversationMessage, Partner, PartneroSettings, Proposal } from "@/lib/data/partnero"
import { ContractRecords, EmptyPartners, ErrorNotice, formatCurrency, formatDate, MetricCard, Pagination, PartnerAvatar, PartnerRecords, SearchInput, StatusPill } from "@/components/partnero-ui"

type ScreenProps = {
  partners: Partner[]
  contracts: Contract[]
  proposals: Proposal[]
  messages: ConversationMessage[]
  settings: PartneroSettings
  onAddPartner: () => void
  onViewPartners: () => void
  onPartnerOpen: (partner: Partner) => void
  onCreateContract: () => void
  onContractOpen: (contract: Contract) => void
  onOpenMessages: (partnerId?: number) => void
  onProposalStatus: (proposal: Proposal, status: "Disetujui" | "Ditolak") => void
  onSendMessage: (partnerId: number, text: string) => Promise<boolean>
  onSelectConversation: (partnerId: number) => void
  onSaveSettings: (settings: PartneroSettings) => Promise<boolean>
  onReload: () => void
  settingsError?: boolean
}

export function DashboardScreen({ partners, contracts, proposals, onAddPartner, onViewPartners, onPartnerOpen, onOpenMessages }: Pick<ScreenProps, "partners" | "contracts" | "proposals" | "onAddPartner" | "onViewPartners" | "onPartnerOpen" | "onOpenMessages">) {
  const activePartners = partners.filter(partner => partner.status === "Aktif").length
  const pendingProposals = proposals.filter(proposal => proposal.status === "Dikirim" || proposal.status === "Negosiasi").length
  const activeContracts = contracts.filter(contract => contract.status === "Aktif")
  const activeContractValue = activeContracts.reduce((total, contract) => total + contract.amount, 0)
  const scoreAverage = average(partners.map(partner => partner.performance))
  const trendAverage = average(partners.map(partner => partner.trend))
  const featuredPartners = [...partners].sort((a, b) => b.matchScore - a.matchScore).slice(0, 4)

  return <>
    <PageTitle title="Ringkasan kemitraan" action={<button className="button-primary" type="button" onClick={onAddPartner}><Plus size={17} /> Tambah mitra</button>} />
    <section className="dashboard-hero" aria-label="Temukan mitra bisnis">
      <div className="hero-decorations" aria-hidden="true">
        <Sparkles className="hero-decoration hero-decoration-sparkle-one" size={19} />
        <Heart className="hero-decoration hero-decoration-heart" size={15} />
        <Sprout className="hero-decoration hero-decoration-sprout" size={21} />
        <Sparkles className="hero-decoration hero-decoration-sparkle-two" size={15} />
      </div>
      <div className="hero-copy">
        <span className="hero-eyebrow"><Activity size={14} /> KEMITRAAN B2B, LEBIH TERARAH</span>
        <h2>Temukan mitra yang<br className="hero-break" /> tumbuh bersama.</h2>
        <p>Temukan, nilai, dan kelola kolaborasi bisnis lintas sektor—dari proposal hingga kontrak.</p>
        <div className="hero-actions"><button type="button" onClick={onViewPartners}><Users size={15} /> Jelajahi mitra</button><button type="button" onClick={onAddPartner}><Plus size={15} /> Tambah mitra</button></div>
      </div>
      <aside className="hero-summary" aria-label="Ringkasan kemitraan">
        <div className="hero-summary-heading"><span>RINGKASAN KEMITRAAN</span><span className="hero-summary-live"><i /> TERKINI</span></div>
        <div className="hero-summary-items"><div><span>Mitra aktif</span><strong>{String(activePartners).padStart(2, "0")}<small> / {String(partners.length).padStart(2, "0")}</small></strong></div><div><span>Nilai kontrak</span><strong>{formatCurrency(activeContractValue)}</strong></div></div>
        <div className="hero-summary-foot"><span><i /> Kolaborasi lintas sektor berjalan</span></div>
      </aside>
    </section>
    <section className="metric-grid" aria-label="Ringkasan kemitraan">
      <MetricCard title="Mitra aktif" value={String(activePartners)} helper={`${partners.length} mitra di jaringan`} icon={<Users size={17} />} />
      <MetricCard title="Proposal menunggu" value={String(pendingProposals)} helper="Lihat percakapan dan beri tanggapan" icon={<FileText size={17} />} tone="violet-icon" onClick={() => onOpenMessages()} />
      <MetricCard title="Kontrak aktif" value={String(activeContracts.length)} helper={formatCurrency(activeContractValue)} icon={<ShieldCheck size={17} />} tone="orange-icon" />
      <MetricCard title="Skor performa" value={scoreAverage.toLocaleString("id-ID", { maximumFractionDigits: 1 })} helper={`Rata-rata KPI · ${formatTrend(trendAverage)}`} icon={<Activity size={17} />} tone="blue-icon" />
    </section>
    <section className="content-grid dashboard-content-grid" aria-label="Kinerja dan komposisi kemitraan">
      <article className="surface performance-card dashboard-chart-card"><PerformanceChart partners={partners} title="Performa kemitraan" description="Rata-rata skor KPI seluruh mitra" /></article>
      <SectorComposition partners={partners} onViewPartners={onViewPartners} />
    </section>
    <section className="surface table-surface"><div className="table-header"><div><h2>Mitra unggulan</h2><p>Skor kecocokan, performa, dan status kerja sama lintas sektor</p></div><button className="text-link" type="button" onClick={onViewPartners}><span>Lihat semua</span><ArrowRight size={14} aria-hidden="true" /></button></div><PartnerRecords partners={featuredPartners} onOpen={onPartnerOpen} onAddPartner={onAddPartner} /></section>
  </>
}

function SectorComposition({ partners, onViewPartners }: { partners: Partner[]; onViewPartners: () => void }) {
  const sectors = [
    { name: "F&B", color: "#718852" },
    { name: "Retail", color: "#b49351" },
    { name: "Fashion", color: "#8f7b98" },
    { name: "Beauty", color: "#c18470" },
    { name: "Hospitality", color: "#638583" },
  ].map(sector => ({ ...sector, count: partners.filter(partner => partner.category === sector.name).length }))
  const total = partners.length
  let accumulated = 0
  const gradient = sectors.map((sector, index) => {
    const start = accumulated
    accumulated += index === sectors.length - 1 ? 100 - accumulated : total ? sector.count / total * 100 : 0
    return `${sector.color} ${start}% ${accumulated}%`
  }).join(", ")
  return <article className="surface category-card">
    <div className="card-heading"><div><h2>Sektor kemitraan</h2><p>Jaringan lintas industri</p></div><span className="sector-total">{total} mitra</span></div>
    <div className="sector-content"><div className="sector-donut" style={{ background: `conic-gradient(${gradient || "#e8eadf 0 100%"})` }} role="img" aria-label={`${total} mitra di lima sektor`}><div><strong>{total}</strong><span>mitra</span></div></div><div className="sector-legend">{sectors.map(sector => <div key={sector.name}><span className="sector-name"><i style={{ backgroundColor: sector.color }} />{sector.name}</span><strong>{sector.count}</strong></div>)}</div></div>
    <button className="text-link sector-link" type="button" onClick={onViewPartners}>Lihat semua sektor <ArrowRight size={14} aria-hidden="true" /></button>
  </article>
}

export function PartnersScreen({ partners, contracts, onAddPartner, onPartnerOpen, onOpenMessages }: Pick<ScreenProps, "partners" | "contracts" | "onAddPartner" | "onPartnerOpen" | "onOpenMessages">) {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("Semua")
  const activeCount = partners.filter(partner => partner.status === "Aktif").length
  const pendingCount = partners.filter(partner => partner.status === "Menunggu").length
  const attentionCount = partners.filter(partner => partner.performance < 80).length
  const scoreAverage = average(partners.map(partner => partner.performance))
  const visiblePartners = partners.filter(partner => {
    const searchMatch = `${partner.name} ${partner.city} ${partner.category}`.toLowerCase().includes(search.trim().toLowerCase())
    const filterMatch = filter === "Semua" || partner.status === filter || (filter === "Perlu perhatian" && partner.performance < 80)
    return searchMatch && filterMatch
  })
  const contractCountFor = (partnerId: number) => contracts.filter(contract => contract.partnerId === partnerId && contract.status === "Aktif").length

  return <>
    <PageTitle title="Jaringan mitra" description="Temukan dan kelola mitra lintas sektor untuk tumbuh bersama." action={<button className="button-primary" type="button" onClick={onAddPartner}><Plus size={17} /> Tambah mitra</button>} />
    <section className="metric-grid compact-metrics" aria-label="Filter ringkasan mitra">
      <FilterMetric title="Semua mitra" value={partners.length} icon={<Users size={17} />} tone="mint-icon" active={filter === "Semua"} onClick={() => setFilter("Semua")} />
      <FilterMetric title="Mitra aktif" value={activeCount} icon={<ShieldCheck size={17} />} tone="violet-icon" active={filter === "Aktif"} onClick={() => setFilter("Aktif")} />
      <FilterMetric title="Menunggu" value={pendingCount} icon={<CalendarDays size={17} />} tone="orange-icon" active={filter === "Menunggu"} onClick={() => setFilter("Menunggu")} />
      <FilterMetric title="Perlu perhatian" value={attentionCount} icon={<ArrowDownRight size={17} />} tone="blue-icon" active={filter === "Perlu perhatian"} onClick={() => setFilter("Perlu perhatian")} />
    </section>
    <section className="surface directory-surface"><div className="directory-toolbar"><div><h2>Daftar mitra</h2><p>Rata-rata skor KPI {scoreAverage.toLocaleString("id-ID", { maximumFractionDigits: 1 })} · {visiblePartners.length} mitra terlihat</p></div><div className="table-controls"><SearchInput value={search} onChange={setSearch} /><button className="outline-button" type="button" onClick={() => { setSearch(""); setFilter("Semua") }}><Filter size={15} /> Atur ulang</button></div></div>{visiblePartners.length ? <PartnerRecords partners={visiblePartners} onOpen={partner => onPartnerOpen({ ...partner, contracts: contractCountFor(partner.id) })} /> : <EmptyPartners onAdd={onAddPartner} />}</section>
  </>
}

export function ContractsScreen({ partners, contracts, onCreateContract, onContractOpen }: Pick<ScreenProps, "partners" | "contracts" | "onCreateContract" | "onContractOpen">) {
  const [filter, setFilter] = useState("Semua")
  const [page, setPage] = useState(1)
  const activeCount = contracts.filter(contract => contract.status === "Aktif").length
  const reviewCount = contracts.filter(contract => contract.status === "Ditinjau").length
  const expiringCount = contracts.filter(contract => contract.status === "Aktif" && daysUntil(contract.endDate) >= 0 && daysUntil(contract.endDate) <= 30).length
  const activeValue = contracts.filter(contract => contract.status === "Aktif").reduce((sum, contract) => sum + contract.amount, 0)
  const filtered = filter === "Semua" ? contracts : filter === "Akan berakhir" ? contracts.filter(contract => contract.status === "Aktif" && daysUntil(contract.endDate) >= 0 && daysUntil(contract.endDate) <= 30) : contracts.filter(contract => contract.status === filter)
  const pageCount = Math.max(1, Math.ceil(filtered.length / 8))
  const currentPage = Math.min(page, pageCount)
  const pageItems = filtered.slice((currentPage - 1) * 8, currentPage * 8)

  return <>
    <PageTitle title="Kontrak kemitraan" description="Pantau nilai kesepakatan dan tanggal berakhir kerja sama." action={<button className="button-primary" type="button" onClick={onCreateContract}><Plus size={17} /> Buat kontrak</button>} />
    <section className="metric-grid compact-metrics" aria-label="Filter ringkasan kontrak">
      <FilterMetric title="Aktif" value={activeCount} icon={<ShieldCheck size={17} />} tone="mint-icon" active={filter === "Aktif"} onClick={() => { setFilter(filter === "Aktif" ? "Semua" : "Aktif"); setPage(1) }} />
      <FilterMetric title="Ditinjau" value={reviewCount} icon={<FileText size={17} />} tone="orange-icon" active={filter === "Ditinjau"} onClick={() => { setFilter(filter === "Ditinjau" ? "Semua" : "Ditinjau"); setPage(1) }} />
      <FilterMetric title="Akan berakhir" value={expiringCount} icon={<CalendarDays size={17} />} tone="violet-icon" active={filter === "Akan berakhir"} onClick={() => { setFilter(filter === "Akan berakhir" ? "Semua" : "Akan berakhir"); setPage(1) }} />
      <MetricCard title="Nilai kontrak aktif" value={formatCurrency(activeValue)} helper="Dihitung dari kontrak aktif" icon={<Activity size={17} />} tone="blue-icon" />
    </section>
    <section className="surface directory-surface"><div className="directory-toolbar"><div><h2>Semua kontrak</h2><p>Nilai kontrak aktif {formatCurrency(activeValue)}</p></div><button className="outline-button" type="button" onClick={() => downloadContracts(filtered, partners)}><ArrowDownRight size={15} /> Unduh</button></div><ContractRecords contracts={pageItems} partners={partners} onOpen={onContractOpen} onCreateContract={onCreateContract} /><Pagination start={filtered.length ? (currentPage - 1) * 8 + 1 : 0} end={Math.min(currentPage * 8, filtered.length)} total={filtered.length} page={currentPage} onPage={setPage} /></section>
  </>
}

export function PerformanceScreen({ partners, onPartnerOpen, onAddPartner }: Pick<ScreenProps, "partners" | "onPartnerOpen" | "onAddPartner">) {
  const averageScore = average(partners.map(partner => partner.performance))
  const onTarget = partners.filter(partner => partner.performance >= 80).length
  const needsAttention = partners.filter(partner => partner.performance < 80).length
  const trend = average(partners.map(partner => partner.trend))
  return <>
    <PageTitle title="Kinerja mitra" description="Lihat hasil kerja sama dan tentukan tindak lanjut berikutnya." />
    <section className="metric-grid compact-metrics" aria-label="Ringkasan kinerja mitra">
      <MetricCard title="Skor rata-rata" value={averageScore.toLocaleString("id-ID", { maximumFractionDigits: 1 })} icon={<Activity size={17} />} />
      <MetricCard title="Mitra capai target" value={`${partners.length ? Math.round(onTarget / partners.length * 100) : 0}%`} helper={`${onTarget} dari ${partners.length} mitra · KPI 80 ke atas`} icon={<ShieldCheck size={17} />} tone="violet-icon" />
      <MetricCard title="Perlu perhatian" value={String(needsAttention)} helper="Skor KPI di bawah 80" icon={<ArrowDownRight size={17} />} tone="orange-icon" />
      <MetricCard title="Tren rata-rata" value={formatTrend(trend)} helper="Rata-rata tren dari semua mitra" icon={<ArrowUpRight size={17} />} tone="blue-icon" />
    </section>
    <section className="surface performance-card kpi-chart-card"><PerformanceChart partners={partners} title="Performa mitra" description="Skor KPI rata-rata seluruh mitra · target 80" /></section>
    <section className="surface directory-surface"><div className="directory-toolbar"><div><h2>Kinerja tiap mitra</h2><p>Skor terakhir mengikuti rata-rata kinerja jaringan.</p></div></div><PartnerRecords partners={partners} onOpen={onPartnerOpen} onAddPartner={onAddPartner} /></section>
  </>
}

export function MessagesScreen({ partners, proposals, messages, initialPartnerId, onProposalStatus, onSendMessage, onSelectConversation }: Pick<ScreenProps, "partners" | "proposals" | "messages" | "onProposalStatus" | "onSendMessage" | "onSelectConversation"> & { initialPartnerId?: number }) {
  const [selectedId, setSelectedId] = useState(initialPartnerId ?? partners[0]?.id ?? 0)
  const [search, setSearch] = useState("")
  const [draft, setDraft] = useState("")
  const selectedPartner = partners.find(partner => partner.id === selectedId) ?? partners[0]
  const selectedMessages = messages.filter(message => message.partnerId === selectedPartner?.id)
  const selectedProposal = proposals.find(proposal => proposal.partnerId === selectedPartner?.id)
  const conversations = partners.filter(partner => `${partner.name} ${partner.category}`.toLowerCase().includes(search.toLowerCase()))
  const unreadCount = (partnerId: number) => messages.filter(message => message.partnerId === partnerId && message.sender === "partner" && !message.read).length
  const chooseConversation = (partnerId: number) => { setSelectedId(partnerId); onSelectConversation(partnerId) }
  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || !selectedPartner) return
    if (await onSendMessage(selectedPartner.id, text)) setDraft("")
  }

  return <>
    <PageTitle title="Pesan" description="Bicarakan rencana kerja sama langsung dengan mitra Anda." />
    <section className="surface message-workspace"><aside className="conversation-sidebar"><div className="conversation-title"><h2>Percakapan <span>{partners.length}</span></h2></div><label className="search-box"><Search size={15} aria-hidden="true" /><input aria-label="Cari percakapan" placeholder="Cari nama mitra" value={search} onChange={event => setSearch(event.target.value)} /></label><div className="conversation-list">{conversations.length === 0 ? <p className="conversation-empty">Percakapan tidak ditemukan. Ubah pencarian.</p> : conversations.map(partner => { const latest = messages.filter(message => message.partnerId === partner.id).at(-1); const unread = unreadCount(partner.id); return <button key={partner.id} className={`conversation-item ${partner.id === selectedPartner?.id ? "conversation-active" : ""}`} type="button" onClick={() => chooseConversation(partner.id)}><PartnerAvatar partner={partner} small /><span className="conversation-copy"><strong>{partner.name}</strong><small>{latest?.text ?? "Mulai percakapan dengan mitra ini."}</small></span><span className="conversation-meta"><time>{latest?.sentAt ?? ""}</time>{unread > 0 && <><i className="unread-dot" aria-hidden="true" /><span className="sr-only">{unread} pesan belum dibaca</span></>}</span></button> })}</div><div className="conversation-footer"><ShieldCheck size={14} /> Percakapan tersimpan di Partnero.</div></aside>
      <div className="chat-panel"><div className="chat-header">{selectedPartner && <><PartnerAvatar partner={selectedPartner} small /><span className="conversation-copy"><strong>{selectedPartner.name}</strong><small>{selectedPartner.city} · {selectedPartner.status === "Aktif" ? "Aktif sekarang" : selectedPartner.status}</small></span><a className="whatsapp-link" href={`https://wa.me/?text=${encodeURIComponent(`Halo ${selectedPartner.contact}, saya ingin membahas peluang kemitraan melalui Partnero.`)}`} target="_blank" rel="noreferrer" aria-label={`Buka WhatsApp untuk menghubungi ${selectedPartner.contact}`}><MessageSquare size={15} /> WhatsApp</a></>}</div><div className="chat-date">Percakapan terbaru</div><div className="chat-messages" aria-live="polite">{selectedMessages.map(message => <div key={message.id} className={`chat-message-row ${message.sender === "team" ? "chat-message-outgoing" : ""}`}>{message.sender === "partner" && selectedPartner && <PartnerAvatar partner={selectedPartner} small />}<div className="chat-message"><span>{message.text}</span><time>{message.sentAt}</time></div></div>)}
        {selectedProposal && <ProposalCard proposal={selectedProposal} onStatus={onProposalStatus} />}
      </div><form className="chat-composer" onSubmit={submitMessage}><textarea aria-label="Tulis pesan" value={draft} onChange={event => setDraft(event.target.value)} placeholder="Tulis pesan untuk mitra…" onKeyDown={event => { if (event.nativeEvent.isComposing || event.keyCode === 229) return; if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit() } }} /><button className="button-primary" type="submit" disabled={!draft.trim()}><span>Kirim pesan</span><ArrowRight size={15} aria-hidden="true" /></button></form></div></section>
  </>
}

function ProposalCard({ proposal, onStatus }: { proposal: Proposal; onStatus: (proposal: Proposal, status: "Disetujui" | "Ditolak") => void }) {
  const canRespond = proposal.status === "Dikirim" || proposal.status === "Negosiasi"
  return <article className="proposal-card"><div className="proposal-heading"><span className="proposal-icon"><FileText size={17} /></span><div><strong>Proposal kemitraan</strong><small>{formatCurrency(proposal.amount)}</small></div><StatusPill status={proposal.status} /></div><div className="proposal-details"><div><span>Jenis kerja sama</span><strong>{proposal.collaboration}</strong></div><div><span>Periode</span><strong>{proposal.period}</strong></div><div><span>Status</span><strong>{proposal.status}</strong></div></div>{canRespond && <div className="proposal-actions"><button className="outline-button" type="button" onClick={() => onStatus(proposal, "Ditolak")}>Tolak</button><button className="button-primary" type="button" onClick={() => onStatus(proposal, "Disetujui")}><Check size={14} /> Setujui</button></div>}</article>
}

const settingsSchema = z.object({
  email: z.email("Masukkan alamat email yang valid."),
  whatsapp: z.string().trim().min(8, "Nomor WhatsApp terlalu pendek.").max(24).regex(/^\+?[0-9][0-9\s()-]{7,22}$/, "Masukkan nomor WhatsApp yang valid."),
  notifications: z.object({ proposals: z.boolean(), contracts: z.boolean(), messages: z.boolean() }),
})

export function SettingsScreen({ settings, partners, onSaveSettings, settingsError, onReload }: Pick<ScreenProps, "settings" | "partners" | "onSaveSettings" | "settingsError" | "onReload">) {
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting, isDirty } } = useForm<PartneroSettings>({ resolver: zodResolver(settingsSchema), defaultValues: settings })
  const saveForm = async (values: PartneroSettings) => { if (await onSaveSettings(values)) reset(values) }
  const notifications = watch("notifications")
  const activeCount = partners.filter(partner => partner.status === "Aktif").length
  const toggles = [
    { key: "proposals" as const, label: "Proposal baru", note: "Kabar saat mitra menanggapi proposal.", icon: <FileText size={17} /> },
    { key: "contracts" as const, label: "Jadwal kontrak", note: "Pengingat sebelum masa kontrak berakhir.", icon: <CalendarDays size={17} /> },
    { key: "messages" as const, label: "Pesan mitra", note: "Pemberitahuan saat mitra mengirim pesan.", icon: <MessageSquare size={17} /> },
  ]
  return <>
    <PageTitle title="Pengaturan" description="Atur kontak operasional dan kabar yang ingin Anda terima." />
    {settingsError ? <ErrorNotice onRetry={onReload} message="Pengaturan belum dapat dimuat." /> : <>
      <section className="settings-banner"><span><ShieldCheck size={18} /></span><div><strong>Profil usaha terverifikasi</strong><small>Informasi perusahaan membantu mitra mengenali bisnis Anda.</small></div><StatusPill status="Aktif" /></section>
      <section className="surface settings-card"><div className="settings-card-heading"><div><h2><Users size={17} /> Profil usaha</h2><p>PT Megah Utama Nusantara · Pemasok dan mitra B2B</p></div></div><div className="company-profile"><span className="company-logo">M</span><div><strong>PT Megah Utama Nusantara</strong><small>Surabaya, Jawa Timur</small><div className="company-meta"><span>{activeCount} mitra aktif</span><span>{partners.length} mitra di jaringan</span></div></div></div><form onSubmit={handleSubmit(saveForm)} noValidate><div className="settings-fields"><label>Email operasional<div className="input-with-icon"><Mail size={15} aria-hidden="true" /><input type="email" {...register("email")} aria-invalid={Boolean(errors.email)} /></div>{errors.email && <small className="field-error">{errors.email.message}</small>}</label><label>Nomor WhatsApp Operasional<input type="tel" {...register("whatsapp")} aria-invalid={Boolean(errors.whatsapp)} />{errors.whatsapp && <small className="field-error">{errors.whatsapp.message}</small>}</label></div><div className="settings-save"><button className="outline-button" type="button" disabled={!isDirty} onClick={() => reset(settings)}>Batalkan</button><button className="button-primary" type="submit" disabled={isSubmitting || !isDirty}><Check size={14} />{isSubmitting ? "Menyimpan…" : "Simpan perubahan"}</button></div></form></section>
      <section className="surface notifications-card"><div className="settings-card-heading"><div><h2><Settings2 size={17} /> Pemberitahuan</h2><p>Pilih kabar yang ingin diterima melalui email.</p></div></div><div className="notification-options">{toggles.map(item => <div className="notification-option" key={item.key}><span className="notification-icon">{item.icon}</span><span className="notification-copy"><strong>{item.label}</strong><small>{item.note}</small></span><button className={`switch-control ${notifications[item.key] ? "switch-on" : ""}`} type="button" role="switch" aria-checked={notifications[item.key]} aria-label={item.label} onClick={() => setValue(`notifications.${item.key}`, !notifications[item.key], { shouldDirty: true })}><span /></button></div>)}</div></section>
    </>}
  </>
}

export function PartnerDrawer({ partner, contracts, onClose, onMessage }: { partner: Partner | null; contracts: Contract[]; onClose: () => void; onMessage: (partnerId: number) => void }) {
  if (!partner) return null
  const partnerContracts = contracts.filter(contract => contract.partnerId === partner.id)
  return <div className="drawer-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><aside className="partner-drawer" role="dialog" aria-modal="true" aria-labelledby="partner-drawer-title" onKeyDown={event => { if (event.key === "Escape") onClose() }} tabIndex={-1}><div className="drawer-heading"><span>Profil mitra</span><button className="modal-close" type="button" aria-label="Tutup detail mitra" onClick={onClose}><X size={18} /></button></div><div className="drawer-profile"><PartnerAvatar partner={partner} /><div><h2 id="partner-drawer-title">{partner.name}</h2><p>{partner.city} · {partner.category}</p><StatusPill status={partner.status} /></div></div><section className="drawer-stats"><div><span>Kecocokan</span><strong>{partner.matchScore}%</strong></div><div><span>Skor KPI</span><strong>{partner.performance}</strong></div><div><span>Kontrak aktif</span><strong>{partnerContracts.filter(contract => contract.status === "Aktif").length}</strong></div></section><section className="drawer-section"><h3>Profil usaha</h3><dl><div><dt>Kontak utama</dt><dd>{partner.contact}</dd></div><div><dt>Email</dt><dd>{partner.email || "Belum ditambahkan"}</dd></div><div><dt>Kota</dt><dd>{partner.city}</dd></div><div><dt>Bergabung</dt><dd>{partner.joined}</dd></div></dl></section><section className="drawer-section"><h3>Kontrak</h3>{partnerContracts.length ? partnerContracts.map(contract => <div className="drawer-contract" key={contract.id}><span><strong>{contract.title}</strong><small>{contract.id} · {formatCurrency(contract.amount)}</small></span><StatusPill status={contract.status} /></div>) : <p className="muted-copy">Belum ada kontrak.</p>}</section><div className="drawer-actions"><button className="button-primary" type="button" onClick={() => onMessage(partner.id)}><MessageSquare size={15} /> Kirim pesan</button><a className="whatsapp-link" href={`https://wa.me/?text=${encodeURIComponent(`Halo ${partner.contact}, saya ingin membahas peluang kemitraan melalui Partnero.`)}`} target="_blank" rel="noreferrer"><MessageSquare size={15} /> WhatsApp</a><button className="outline-button" type="button" onClick={onClose}>Tutup</button></div></aside></div>
}

export function ContractDrawer({ contract, partner, onClose }: { contract: Contract | null; partner?: Partner; onClose: () => void }) {
  if (!contract) return null
  return <div className="drawer-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><aside className="partner-drawer contract-drawer" role="dialog" aria-modal="true" aria-labelledby="contract-drawer-title"><div className="drawer-heading"><span>Rincian kontrak</span><button className="modal-close" type="button" aria-label="Tutup detail kontrak" onClick={onClose}><X size={18} /></button></div><span className="contract-icon"><FileText size={19} /></span><h2 id="contract-drawer-title">{contract.title}</h2><p className="muted-copy">{contract.id}</p><StatusPill status={contract.status} /><section className="drawer-section"><dl><div><dt>Mitra</dt><dd>{partner?.name ?? "Mitra"}</dd></div><div><dt>Nilai kontrak</dt><dd>{formatCurrency(contract.amount)}</dd></div><div><dt>Tanggal mulai</dt><dd>{formatDate(contract.startDate)}</dd></div><div><dt>Berakhir</dt><dd>{formatDate(contract.endDate)}</dd></div></dl></section><button className="outline-button drawer-close-action" type="button" onClick={onClose}>Tutup</button></aside></div>
}

export function PageTitle({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="welcome-row page-title-row"><div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}

function FilterMetric({ title, value, icon, tone, active, onClick }: { title: string; value: number; icon: ReactNode; tone: string; active: boolean; onClick: () => void }) {
  return <button type="button" aria-pressed={active} className={`metric-card mini-metric filter-metric ${active ? "filter-metric-active" : ""}`} onClick={onClick}><div className="metric-top"><span>{title}</span><span className={`metric-icon ${tone}`}>{icon}</span></div><div className="metric-value">{value}</div></button>
}

function PerformanceChart({ partners, title, description }: { partners: Partner[]; title: string; description: string }) {
  const score = average(partners.map(partner => partner.performance))
  const scores = useMemo(() => [Math.max(62, score - 19), Math.max(64, score - 15), Math.max(66, score - 11), Math.max(68, score - 7), Math.max(70, score - 3), score].map(value => Math.min(99, Math.max(60, value))), [score])
  const yFor = (value: number) => 190 - ((value - 60) / 40) * 190
  const points = scores.map((value, index) => `${(index / (scores.length - 1)) * 700},${yFor(value)}`)
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"}${point}`).join(" ")
  const fillPath = `${linePath} L700 190 L0 190 Z`
  return <><div className="card-heading"><div><h2>{title}</h2><p>{description}</p></div><span className="chart-period">Jun–Nov</span></div><div className="chart-legend"><span><i /> Performa</span><span><i className="legend-target" /> Target 80</span><strong>{score.toLocaleString("id-ID", { maximumFractionDigits: 1 })}{" "}<small>{partners.length} mitra</small></strong></div><div className="chart-wrap compact-chart"><div className="chart-y"><span>100</span><span>90</span><span>80</span><span>70</span><span>60</span></div><div className="chart" role="img" aria-label={`Grafik skor KPI Juni hingga November, skala 60 sampai 100, nilai terakhir ${score.toLocaleString("id-ID", { maximumFractionDigits: 1 })}`}><div className="chart-gridlines"><i /><i /><i /><i /><i /></div><div className="target-line"><span>Target 80</span></div><svg viewBox="0 0 700 190" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="partnero-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#82976b" stopOpacity=".2" /><stop offset="100%" stopColor="#82976b" stopOpacity="0" /></linearGradient></defs><path d={fillPath} fill="url(#partnero-chart-fill)" /><path d={linePath} fill="none" stroke="#718352" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" /><circle cx="700" cy={yFor(scores[scores.length - 1])} r="5" fill="#fff" stroke="#718352" strokeWidth="3" vectorEffect="non-scaling-stroke" /></svg><div className="chart-x"><span>Jun</span><span>Jul</span><span>Agu</span><span>Sep</span><span>Okt</span><span>Nov</span></div></div></div></>
}

function average(values: number[]) { return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0 }
function formatTrend(value: number) { return `${value >= 0 ? "+" : ""}${value.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%` }
function daysUntil(value: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date())
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find(item => item.type === type)?.value)
  const today = Date.UTC(part("year"), part("month") - 1, part("day"))
  return Math.ceil((Date.parse(`${value}T00:00:00Z`) - today) / 86_400_000)
}
function downloadContracts(contracts: Contract[], partners: Partner[]) {
  const rows = [["ID", "Nama kontrak", "Mitra", "Tanggal mulai", "Berakhir", "Nilai", "Status"], ...contracts.map(contract => [contract.id, contract.title, partners.find(partner => partner.id === contract.partnerId)?.name ?? "Mitra", formatDate(contract.startDate), formatDate(contract.endDate), formatCurrency(contract.amount), contract.status])]
  const csv = rows.map(row => row.map(value => `"${value.replaceAll('"', '""')}"`).join(",")).join("\n")
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: "text/csv;charset=utf-8" }))
  link.download = "kontrak-partnero.csv"
  link.click()
  URL.revokeObjectURL(link.href)
}
