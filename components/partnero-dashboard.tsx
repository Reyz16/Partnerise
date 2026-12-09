"use client"

import useSWR from "swr"
import { useState } from "react"
import { Activity, BriefcaseBusiness, CalendarDays, ChevronDown, ChevronRight, CircleHelp, FileCheck2, LayoutDashboard, Menu, MessageSquare, Package, Settings2, X } from "lucide-react"
import type { Contract, ConversationMessage, Partner, PartneroSettings, Proposal } from "@/lib/data/partnero"
import { ContractFormDialog, PartnerFormDialog } from "@/components/partnero-forms"
import { ContractDrawer, ContractsScreen, DashboardScreen, MessagesScreen, PartnerDrawer, PartnersScreen, PerformanceScreen, SettingsScreen } from "@/components/partnero-screens"
import { ErrorNotice, LoadingCards } from "@/components/partnero-ui"
import { CatalogScreen } from "@/components/partnero-catalog"

type PageName = "Dashboard" | "Jaringan Mitra" | "Katalog" | "Kontrak" | "Kinerja mitra" | "Pesan" | "Pengaturan"
type ToastMessage = { id: number; text: string; type: "success" | "error" }

const navigation: { name: PageName; icon: typeof LayoutDashboard }[] = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Jaringan Mitra", icon: BriefcaseBusiness },
  { name: "Katalog", icon: Package },
  { name: "Kontrak", icon: FileCheck2 },
  { name: "Kinerja mitra", icon: Activity },
  { name: "Pesan", icon: MessageSquare },
  { name: "Pengaturan", icon: Settings2 },
]

async function fetcher<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error("Permintaan tidak dapat diproses.")
  return response.json() as Promise<T>
}

async function sendRequest<T>(url: string, method: string, body?: unknown): Promise<T> {
  const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) })
  const result = await response.json().catch(() => null)
  if (!response.ok) throw new Error(result?.message ?? "Perubahan belum tersimpan. Coba lagi.")
  return result as T
}

type InitialDashboardData = {
  partners: Partner[]
  contracts: Contract[]
  proposals: Proposal[]
  messages: ConversationMessage[]
  settings: PartneroSettings
}

export default function PartneroDashboard({ initialData }: { initialData?: InitialDashboardData }) {
  const { data: partners, error: partnersError, mutate: mutatePartners } = useSWR<Partner[]>("/api/partners", fetcher, { fallbackData: initialData?.partners })
  const { data: contracts, error: contractsError, mutate: mutateContracts } = useSWR<Contract[]>("/api/contracts", fetcher, { fallbackData: initialData?.contracts })
  const { data: proposals, error: proposalsError, mutate: mutateProposals } = useSWR<Proposal[]>("/api/proposals", fetcher, { fallbackData: initialData?.proposals })
  const { data: messages, error: messagesError, mutate: mutateMessages } = useSWR<ConversationMessage[]>("/api/messages", fetcher, { fallbackData: initialData?.messages })
  const { data: settings, error: settingsError, mutate: mutateSettings } = useSWR<PartneroSettings>("/api/settings", fetcher, { fallbackData: initialData?.settings })
  const [active, setActive] = useState<PageName>("Dashboard")
  const [mobileNav, setMobileNav] = useState(false)
  const [partnerDialog, setPartnerDialog] = useState(false)
  const [contractDialog, setContractDialog] = useState(false)
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null)
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null)
  const [messagePartnerId, setMessagePartnerId] = useState<number | undefined>()
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const toast = (text: string, type: ToastMessage["type"] = "success") => {
    const id = Date.now()
    setToasts(current => [...current, { id, text, type }])
    window.setTimeout(() => setToasts(current => current.filter(item => item.id !== id)), 3600)
  }
  const reloadAll = async () => { await Promise.all([mutatePartners(), mutateContracts(), mutateProposals(), mutateMessages(), mutateSettings()]) }
  const setPage = (page: PageName) => { setActive(page); setMobileNav(false) }

  const addPartner = async (values: { name: string; city: string; category: string }) => {
    try {
      await sendRequest<Partner>("/api/partners", "POST", values)
      await mutatePartners()
      setPartnerDialog(false)
      toast("Mitra disimpan")
    } catch (error) { toast(error instanceof Error ? error.message : "Mitra belum tersimpan. Coba lagi.", "error") }
  }

  const addContract = async (values: { partnerId: number; title: string; amount: number; startDate: string; endDate: string }) => {
    try {
      await sendRequest<Contract>("/api/contracts", "POST", values)
      await mutateContracts()
      setContractDialog(false)
      toast("Kontrak masuk ke daftar Ditinjau")
    } catch (error) { toast(error instanceof Error ? error.message : "Kontrak belum tersimpan. Coba lagi.", "error") }
  }

  const updateProposal = async (proposal: Proposal, status: "Disetujui" | "Ditolak") => {
    if (status === "Ditolak" && !window.confirm("Tolak proposal ini? Tindakan ini tidak dapat dibatalkan.")) return
    try {
      await sendRequest<Proposal>("/api/proposals", "PATCH", { id: proposal.id, status })
      await mutateProposals()
      toast(status === "Disetujui" ? "Proposal disetujui" : "Proposal ditolak")
    } catch (error) { toast(error instanceof Error ? error.message : "Status proposal belum berubah. Coba lagi.", "error") }
  }

  const sendMessage = async (partnerId: number, text: string) => {
    try {
      await sendRequest<ConversationMessage>("/api/messages", "POST", { partnerId, text })
      await mutateMessages()
      return true
    } catch (error) {
      toast(error instanceof Error ? error.message : "Pesan belum terkirim. Coba lagi.", "error")
      return false
    }
  }

  const markRead = async (partnerId: number) => {
    try {
      await sendRequest<{ ok: boolean }>("/api/messages", "PATCH", { partnerId })
      await mutateMessages()
    } catch { toast("Pesan belum dapat diperbarui. Coba lagi.", "error") }
  }

  const saveSettings = async (values: PartneroSettings) => {
    try {
      const saved = await sendRequest<PartneroSettings>("/api/settings", "PUT", values)
      await mutateSettings(saved, false)
      toast("Perubahan disimpan")
      return true
    } catch (error) {
      toast(error instanceof Error ? error.message : "Perubahan belum tersimpan. Coba lagi.", "error")
      return false
    }
  }

  const openMessages = (partnerId?: number) => {
    setMessagePartnerId(partnerId)
    setSelectedPartner(null)
    setActive("Pesan")
  }
  const openPartnerMessages = (partnerId: number) => openMessages(partnerId)
  const errors = [partnersError, contractsError, proposalsError, messagesError].some(Boolean)
  const dataReady = Boolean(partners && contracts && proposals && messages && (settings || settingsError))
  const pagePartners = partners ?? []
  const pageContracts = contracts ?? []
  const pageProposals = proposals ?? []
  const pageMessages = messages ?? []
  const pageSettings = settings ?? { email: "", whatsapp: "", notifications: { proposals: false, contracts: false, messages: false } }
  const currentDate = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "2-digit", month: "long", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date())

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`} aria-label="Navigasi utama"><button className="brand" type="button" onClick={() => setPage("Dashboard")} aria-label="Partnero beranda"><span className="brand-mark"><span /><span /><span /><span /></span><span>Partnero</span><span className="brand-beta">Enterprise</span></button>
      <div className="workspace-select"><span className="workspace-logo">M</span><span className="workspace-copy"><strong>PT Megah Utama</strong><small>Pemasok · Kemitraan B2B</small></span><ChevronDown size={15} aria-hidden="true" /></div>
      <div className="nav-group"><div className="nav-label">Ruang kerja</div>{navigation.map(item => <button key={item.name} className={`nav-item ${active === item.name ? "nav-active" : ""}`} type="button" aria-current={active === item.name ? "page" : undefined} onClick={() => setPage(item.name)}><item.icon size={17} strokeWidth={1.8} /><span>{item.name}</span>{item.name === "Kontrak" && <span className="nav-count">{contracts?.filter(contract => contract.status === "Aktif").length ?? 0}</span>}</button>)}</div>
      <div className="sidebar-spacer" /><div className="sidebar-help"><span className="help-icon"><CircleHelp size={17} /></span><strong>Butuh bantuan?</strong><p>Tim Partnero siap membantu Anda.</p></div><div className="user-profile"><img className="user-avatar" src="/avatars/raka-adinata.png" alt="" /><span className="workspace-copy"><strong>Raka Adinata</strong><small>Administrator</small></span></div>
    </aside>
    {mobileNav && <button className="mobile-backdrop" type="button" aria-label="Tutup menu" onClick={() => setMobileNav(false)} />}
    <main className="main-area"><header className="topbar"><div className="breadcrumbs"><button className="mobile-menu" type="button" onClick={() => setMobileNav(true)} aria-label="Buka menu"><Menu size={20} /></button><span>Beranda</span><ChevronRight size={14} aria-hidden="true" /><strong>{active === "Dashboard" ? "Ringkasan" : active}</strong></div><div className="topbar-actions"><span className="today-label" suppressHydrationWarning><CalendarDays size={14} aria-hidden="true" /> {currentDate}</span><img className="top-avatar" src="/avatars/raka-adinata.png" alt="Profil Raka Adinata" /></div></header>
      <div className="page-content">{!dataReady ? errors ? <ErrorNotice onRetry={reloadAll} message="Data kemitraan belum dapat dimuat." /> : <LoadingCards /> : <>
        {active === "Dashboard" && <DashboardScreen partners={pagePartners} contracts={pageContracts} proposals={pageProposals} onAddPartner={() => setPartnerDialog(true)} onViewPartners={() => setActive("Jaringan Mitra")} onPartnerOpen={setSelectedPartner} onOpenMessages={openMessages} />}
        {active === "Jaringan Mitra" && <PartnersScreen partners={pagePartners} contracts={pageContracts} onAddPartner={() => setPartnerDialog(true)} onPartnerOpen={setSelectedPartner} onOpenMessages={openMessages} />}
        {active === "Katalog" && <CatalogScreen partners={pagePartners} contracts={pageContracts} onPartnerOpen={setSelectedPartner} onOpenMessages={openMessages} onAddProduct={() => toast("Tambah produk belum tersedia pada katalog ini.", "error")} />}
        {active === "Kontrak" && <ContractsScreen partners={pagePartners} contracts={pageContracts} onCreateContract={() => setContractDialog(true)} onContractOpen={setSelectedContract} />}
        {active === "Kinerja mitra" && <PerformanceScreen partners={pagePartners} onPartnerOpen={setSelectedPartner} onAddPartner={() => setPartnerDialog(true)} />}
        {active === "Pesan" && <MessagesScreen key={messagePartnerId ?? "default"} initialPartnerId={messagePartnerId} partners={pagePartners} proposals={pageProposals} messages={pageMessages} onProposalStatus={updateProposal} onSendMessage={sendMessage} onSelectConversation={markRead} />}
        {active === "Pengaturan" && <SettingsScreen partners={pagePartners} settings={pageSettings} onSaveSettings={saveSettings} settingsError={Boolean(settingsError)} onReload={reloadAll} />}
      </>}</div>
    </main>
    <div className="toast-stack" aria-live="polite" aria-atomic="false">{toasts.map(item => <div key={item.id} className={`toast-message ${item.type === "error" ? "toast-error" : ""}`} role={item.type === "error" ? "alert" : "status"}>{item.text}<button type="button" aria-label="Tutup pemberitahuan" onClick={() => setToasts(current => current.filter(toastItem => toastItem.id !== item.id))}><X size={15} /></button></div>)}</div>
    {partnerDialog && <PartnerFormDialog onClose={() => setPartnerDialog(false)} onSubmit={addPartner} />}
    {contractDialog && partners && <ContractFormDialog partners={partners} onClose={() => setContractDialog(false)} onSubmit={addContract} />}
    <PartnerDrawer partner={selectedPartner} contracts={pageContracts} onClose={() => setSelectedPartner(null)} onMessage={openPartnerMessages} />
    <ContractDrawer contract={selectedContract} partner={pagePartners.find(partner => partner.id === selectedContract?.partnerId)} onClose={() => setSelectedContract(null)} />
  </div>
}
