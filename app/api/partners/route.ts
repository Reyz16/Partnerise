import { NextResponse } from "next/server"
import { z } from "zod"
import { createPartner, getPartners } from "@/lib/data/partnero"

const partnerSchema = z.object({
  name: z.string().trim().min(1, "Nama usaha wajib diisi.").max(120),
  city: z.string().trim().max(80).default(""),
  category: z.string().trim().min(1).max(60),
})

export async function GET() {
  return NextResponse.json(getPartners())
}

export async function POST(request: Request) {
  const parsed = partnerSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ message: "Periksa kembali nama usaha, kota, dan kategori." }, { status: 400 })
  return NextResponse.json(createPartner(parsed.data), { status: 201 })
}
