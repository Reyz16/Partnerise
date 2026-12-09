export type PartnerStatus = "Aktif" | "Menunggu" | "Tidak aktif"
export type ContractStatus = "Aktif" | "Ditinjau"
export type ProposalStatus = "Dikirim" | "Negosiasi" | "Disetujui" | "Ditolak"

export type Partner = {
  id: number
  name: string
  contact: string
  email: string
  category: string
  city: string
  status: PartnerStatus
  matchScore: number
  performance: number
  trend: number
  contracts: number
  initials: string
  color: string
  joined: string
}

export type Contract = {
  id: string
  partnerId: number
  title: string
  amount: number
  status: ContractStatus
  startDate: string
  endDate: string
}

export type Proposal = {
  id: number
  partnerId: number
  collaboration: string
  period: string
  status: ProposalStatus
  amount: number
}

export type ConversationMessage = {
  id: number
  partnerId: number
  sender: "team" | "partner"
  text: string
  sentAt: string
  read: boolean
}

export type PartneroSettings = {
  email: string
  whatsapp: string
  notifications: {
    proposals: boolean
    contracts: boolean
    messages: boolean
  }
}

const idDate = (daysFromToday: number) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date())
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find(part => part.type === type)?.value)
  return new Date(Date.UTC(value("year"), value("month") - 1, value("day") + daysFromToday)).toISOString().slice(0, 10)
}

const partners: Partner[] = [
  { id: 1, name: "Kopi Nusantara Roastery", contact: "Hendro Kusuma", email: "hendro@kopinusantara.id", category: "F&B", city: "Surabaya", status: "Aktif", matchScore: 98, performance: 98, trend: 18, contracts: 3, initials: "KN", color: "mint", joined: "12 Jan 2025" },
  { id: 2, name: "Gaya Lokal Studio", contact: "Dimas Pratama", email: "dimas@gayalokal.studio", category: "Fashion", city: "Bandung", status: "Aktif", matchScore: 96, performance: 96, trend: 16, contracts: 2, initials: "GL", color: "lilac", joined: "18 Feb 2025" },
  { id: 3, name: "Cantika Glow Lab", contact: "Agus Setiawan", email: "agus@cantikaglow.id", category: "Beauty", city: "Jakarta", status: "Aktif", matchScore: 92, performance: 92, trend: 12, contracts: 1, initials: "CG", color: "peach", joined: "03 Mar 2025" },
  { id: 4, name: "Griya Ritel Sentosa", contact: "Siti Rahmawati", email: "siti@griyaritel.id", category: "Retail", city: "Semarang", status: "Menunggu", matchScore: 78, performance: 78, trend: -2, contracts: 1, initials: "GR", color: "sky", joined: "21 Mar 2025" },
  { id: 5, name: "NusaStay Hospitality", contact: "Rani Ningsih", email: "rani@nusastay.id", category: "Hospitality", city: "Yogyakarta", status: "Menunggu", matchScore: 74, performance: 74, trend: -6, contracts: 1, initials: "NS", color: "butter", joined: "05 Apr 2025" },
  { id: 6, name: "Rasa Kita Kitchen", contact: "Fajar Nugroho", email: "fajar@rasakita.id", category: "F&B", city: "Malang", status: "Tidak aktif", matchScore: 68, performance: 68, trend: 0, contracts: 0, initials: "RK", color: "rose", joined: "17 Apr 2025" },
]

const contracts: Contract[] = [
  { id: "CTR-2026-042", partnerId: 1, title: "Program kolaborasi kanal digital", amount: 240_000_000, status: "Aktif", startDate: "2026-01-15", endDate: idDate(8) },
  { id: "CTR-2026-043", partnerId: 3, title: "Kampanye kolaborasi brand Q1", amount: 85_000_000, status: "Aktif", startDate: "2026-01-28", endDate: idDate(15) },
  { id: "CTR-2026-044", partnerId: 4, title: "Aktivasi jaringan retail Jawa", amount: 165_000_000, status: "Aktif", startDate: "2026-02-02", endDate: idDate(27) },
  { id: "CTR-2026-045", partnerId: 2, title: "Program pengembangan mitra", amount: 64_500_000, status: "Ditinjau", startDate: "2026-02-12", endDate: idDate(75) },
  { id: "CTR-2026-046", partnerId: 1, title: "Distribusi produk area Surabaya", amount: 220_000_000, status: "Aktif", startDate: "2026-03-01", endDate: "2027-03-01" },
  { id: "CTR-2026-047", partnerId: 1, title: "Program reseller komunitas", amount: 180_000_000, status: "Aktif", startDate: "2026-04-10", endDate: "2027-04-10" },
  { id: "CTR-2026-048", partnerId: 2, title: "Kampanye kreator lokal", amount: 150_000_000, status: "Aktif", startDate: "2026-05-05", endDate: "2027-05-05" },
  { id: "CTR-2026-049", partnerId: 2, title: "Penjualan koleksi bersama", amount: 100_000_000, status: "Aktif", startDate: "2026-06-12", endDate: "2027-06-12" },
  { id: "CTR-2026-050", partnerId: 5, title: "Paket pengalaman menginap", amount: 100_000_000, status: "Aktif", startDate: "2026-07-01", endDate: "2027-07-01" },
  { id: "CTR-2026-051", partnerId: 3, title: "Program bundel produk kecantikan", amount: 70_000_000, status: "Ditinjau", startDate: "2026-08-15", endDate: "2027-02-15" },
]

const proposals: Proposal[] = [
  { id: 1, partnerId: 1, collaboration: "Distribusi produk dan pemasaran bersama", period: "Jan–Jun 2027", status: "Dikirim", amount: 240_000_000 },
  { id: 2, partnerId: 2, collaboration: "Kampanye koleksi kolaborasi", period: "Feb–Jul 2027", status: "Negosiasi", amount: 150_000_000 },
]

const messages: ConversationMessage[] = [
  { id: 1, partnerId: 1, sender: "team", text: "Halo Mas Hendro, proposal kemitraan dan rancangan targetnya sudah saya kirim. Boleh dicek saat senggang?", sentAt: "09.12", read: true },
  { id: 2, partnerId: 1, sender: "partner", text: "Siap, saya cek dulu ya. Sejauh ini cakupan distribusinya sudah sesuai kebutuhan kami.", sentAt: "09.18", read: false },
  { id: 3, partnerId: 2, sender: "partner", text: "Untuk kampanye koleksi, kami tertarik. Bisa kita sesuaikan jadwal peluncurannya ke bulan depan?", sentAt: "Kemarin", read: false },
  { id: 4, partnerId: 2, sender: "team", text: "Bisa, Mas Dimas. Saya kirim revisi jadwal dan detail pembagiannya hari ini.", sentAt: "Kemarin", read: true },
  { id: 5, partnerId: 3, sender: "partner", text: "Terima kasih sudah menghubungi kami. Tim sudah menerima rancangan kampanyenya.", sentAt: "Sel, 16.40", read: true },
  { id: 6, partnerId: 3, sender: "team", text: "Sama-sama, Pak Agus. Kalau ada bagian yang perlu disesuaikan, kabari saya saja.", sentAt: "Sel, 16.52", read: true },
  { id: 7, partnerId: 4, sender: "team", text: "Halo Bu Siti, kami ingin membahas rencana aktivasi toko untuk wilayah Jawa Tengah.", sentAt: "Sen, 10.05", read: true },
  { id: 8, partnerId: 4, sender: "partner", text: "Boleh, kami sedang menyiapkan daftar toko yang bisa ikut programnya.", sentAt: "Sen, 10.24", read: true },
  { id: 9, partnerId: 5, sender: "partner", text: "Saya sudah menerima ringkasan kerja samanya. Tim kami akan membahasnya di rapat Jumat.", sentAt: "Jum, 14.10", read: true },
  { id: 10, partnerId: 5, sender: "team", text: "Baik, Bu Rani. Saya siap kalau ada pertanyaan dari tim saat rapat.", sentAt: "Jum, 14.16", read: true },
  { id: 11, partnerId: 6, sender: "team", text: "Halo Pak Fajar, apakah ada waktu untuk membahas peluang kerja sama menu musiman?", sentAt: "Rab, 11.20", read: true },
  { id: 12, partnerId: 6, sender: "partner", text: "Boleh, saya bisa luangkan waktu Kamis sore. Nanti saya kabari jam pastinya.", sentAt: "Rab, 11.37", read: true },
]

let nextPartnerId = 7
let nextMessageId = 13
let settings: PartneroSettings = {
  email: "raka@megahutama.co.id",
  whatsapp: "+62 812-3456-7890",
  notifications: { proposals: true, contracts: true, messages: true },
}

export const getPartners = () => partners
export const getContracts = () => contracts
export const getProposals = () => proposals
export const getMessages = () => messages
export const getSettings = () => settings

export function createPartner(input: { name: string; city: string; category: string }) {
  const initials = input.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()
  const partner: Partner = {
    id: nextPartnerId++, name: input.name.trim(), city: input.city.trim() || "Belum diisi", category: input.category,
    contact: "Kontak belum ditambahkan", email: "", status: "Menunggu", matchScore: 0, performance: 0,
    trend: 0, contracts: 0, initials: initials || "MI", color: "mint",
    joined: new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date()),
  }
  partners.unshift(partner)
  return partner
}

export function createContract(input: { partnerId: number; title: string; amount: number; startDate: string; endDate: string }) {
  const contract: Contract = {
    ...input,
    id: `CTR-${new Date().getFullYear()}-${String(contracts.length + 42).padStart(3, "0")}`,
    status: "Ditinjau",
  }
  contracts.unshift(contract)
  return contract
}

export function updateProposal(id: number, status: "Disetujui" | "Ditolak") {
  const proposal = proposals.find(item => item.id === id)
  if (!proposal) return null
  proposal.status = status
  return proposal
}

export function sendMessage(input: { partnerId: number; text: string }) {
  const message: ConversationMessage = {
    id: nextMessageId++, partnerId: input.partnerId, sender: "team", text: input.text.trim(),
    sentAt: new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(new Date()), read: true,
  }
  messages.push(message)
  return message
}

export function markConversationRead(partnerId: number) {
  messages.forEach(message => {
    if (message.partnerId === partnerId) message.read = true
  })
}

export function saveSettings(input: PartneroSettings) {
  settings = input
  return settings
}
