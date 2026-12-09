"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { X } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import type { Partner } from "@/lib/data/partnero"

const partnerSchema = z.object({
  name: z.string().trim().min(1, "Nama usaha wajib diisi.").max(120, "Nama usaha terlalu panjang."),
  city: z.string().trim().max(80, "Nama kota terlalu panjang."),
  category: z.string().min(1, "Pilih kategori usaha."),
})

type PartnerFormValues = z.infer<typeof partnerSchema>

export function PartnerFormDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (values: PartnerFormValues) => Promise<void> }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<PartnerFormValues>({
    resolver: zodResolver(partnerSchema), defaultValues: { name: "", city: "", category: "F&B" },
  })
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="partner-dialog-title" onKeyDown={event => { if (event.key === "Escape") onClose() }} tabIndex={-1}>
    <div className="modal-heading"><span className="modal-icon">+</span><button className="modal-close" type="button" aria-label="Tutup dialog" onClick={onClose}><X size={18} /></button></div>
    <h2 id="partner-dialog-title">Tambah mitra</h2><p className="modal-subtitle">Catat profil dasar usaha yang ingin Anda ajak bekerja sama.</p>
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <label>Nama usaha <span className="required-mark">*</span><input autoFocus {...register("name")} aria-invalid={Boolean(errors.name)} placeholder="Contoh: Sumber Pangan Sejahtera" />{errors.name && <small className="field-error">{errors.name.message}</small>}</label>
      <label>Kota<input {...register("city")} aria-invalid={Boolean(errors.city)} placeholder="Kota domisili" />{errors.city && <small className="field-error">{errors.city.message}</small>}</label>
      <label>Kategori usaha<select {...register("category")} aria-invalid={Boolean(errors.category)}><option value="F&B">F&B</option><option value="Fashion">Fashion</option><option value="Beauty">Beauty</option><option value="Retail">Retail</option><option value="Hospitality">Hospitality</option><option value="Pemasok">Pemasok</option></select>{errors.category && <small className="field-error">{errors.category.message}</small>}</label>
      <div className="form-note">Status awal mitra baru adalah Menunggu.</div>
      <div className="modal-actions"><button className="outline-button" type="button" onClick={onClose}>Batalkan</button><button className="button-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? "Menyimpan…" : "Simpan mitra"}</button></div>
    </form>
  </section></div>
}

const contractSchema = z.object({
  partnerId: z.coerce.number().int().positive("Pilih mitra."),
  title: z.string().trim().min(1, "Judul kontrak wajib diisi.").max(160),
  amount: z.string().min(1, "Nilai kontrak wajib diisi.").refine(value => Number(value) > 0, "Nilai kontrak harus lebih dari nol."),
  startDate: z.string().min(1, "Tanggal mulai wajib diisi."),
  endDate: z.string().min(1, "Tanggal berakhir wajib diisi."),
}).refine(value => value.endDate > value.startDate, { message: "Tanggal berakhir harus setelah tanggal mulai.", path: ["endDate"] })

type ContractFormValues = z.infer<typeof contractSchema>

function getDateOffset(days: number) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date())
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find(part => part.type === type)?.value)
  return new Date(Date.UTC(value("year"), value("month") - 1, value("day") + days)).toISOString().slice(0, 10)
}

export function ContractFormDialog({ partners, onClose, onSubmit }: { partners: Partner[]; onClose: () => void; onSubmit: (values: { partnerId: number; title: string; amount: number; startDate: string; endDate: string }) => Promise<void> }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.input<typeof contractSchema>, unknown, ContractFormValues>({
    resolver: zodResolver(contractSchema), defaultValues: { partnerId: 0, title: "", amount: "", startDate: getDateOffset(0), endDate: getDateOffset(90) },
  })
  const submit = async (values: ContractFormValues) => onSubmit({ ...values, partnerId: Number(values.partnerId), amount: Number(values.amount) })
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="contract-dialog-title" onKeyDown={event => { if (event.key === "Escape") onClose() }} tabIndex={-1}>
    <div className="modal-heading"><span className="modal-icon">+</span><button className="modal-close" type="button" aria-label="Tutup dialog" onClick={onClose}><X size={18} /></button></div>
    <h2 id="contract-dialog-title">Buat kontrak</h2><p className="modal-subtitle">Isi ringkasan kesepakatan. Kontrak baru akan masuk ke status Ditinjau.</p>
    <form onSubmit={handleSubmit(submit)} noValidate>
      <label>Mitra<select {...register("partnerId")} aria-invalid={Boolean(errors.partnerId)}><option value="0">Pilih mitra</option>{partners.map(partner => <option key={partner.id} value={partner.id}>{partner.name}</option>)}</select>{errors.partnerId && <small className="field-error">{errors.partnerId.message}</small>}</label>
      <label>Judul kontrak<input {...register("title")} aria-invalid={Boolean(errors.title)} placeholder="Contoh: Distribusi produk bersama" />{errors.title && <small className="field-error">{errors.title.message}</small>}</label>
      <label>Nilai kontrak (Rp)<input type="number" min="1" inputMode="numeric" {...register("amount")} aria-invalid={Boolean(errors.amount)} placeholder="240000000" />{errors.amount && <small className="field-error">{errors.amount.message}</small>}</label>
      <div className="form-grid"><label>Tanggal mulai<input type="date" {...register("startDate")} aria-invalid={Boolean(errors.startDate)} />{errors.startDate && <small className="field-error">{errors.startDate.message}</small>}</label><label>Tanggal berakhir<input type="date" {...register("endDate")} aria-invalid={Boolean(errors.endDate)} />{errors.endDate && <small className="field-error">{errors.endDate.message}</small>}</label></div>
      <div className="modal-actions"><button className="outline-button" type="button" onClick={onClose}>Batalkan</button><button className="button-primary" type="submit" disabled={isSubmitting}>{isSubmitting ? "Menyimpan…" : "Simpan kontrak"}</button></div>
    </form>
  </section></div>
}
