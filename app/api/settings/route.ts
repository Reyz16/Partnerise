import { NextResponse } from "next/server"
import { z } from "zod"
import { getSettings, saveSettings } from "@/lib/data/partnero"

const settingsSchema = z.object({
  email: z.email("Masukkan alamat email yang valid."),
  whatsapp: z.string().trim().min(8, "Nomor WhatsApp terlalu pendek.").max(24).regex(/^\+?[0-9][0-9\s()-]{7,22}$/, "Masukkan nomor WhatsApp yang valid."),
  notifications: z.object({ proposals: z.boolean(), contracts: z.boolean(), messages: z.boolean() }),
})

export async function GET() {
  return NextResponse.json(getSettings())
}

export async function PUT(request: Request) {
  const parsed = settingsSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ message: "Periksa kembali email dan nomor WhatsApp." }, { status: 400 })
  return NextResponse.json(saveSettings(parsed.data))
}
