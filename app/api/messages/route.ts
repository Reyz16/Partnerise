import { NextResponse } from "next/server"
import { z } from "zod"
import { getMessages, markConversationRead, sendMessage } from "@/lib/data/partnero"

const messageSchema = z.object({ partnerId: z.number().int().positive(), text: z.string().trim().min(1).max(2000) })
const readSchema = z.object({ partnerId: z.number().int().positive() })

export async function GET() {
  return NextResponse.json(getMessages())
}

export async function POST(request: Request) {
  const parsed = messageSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ message: "Tulis pesan sebelum mengirim." }, { status: 400 })
  return NextResponse.json(sendMessage(parsed.data), { status: 201 })
}

export async function PATCH(request: Request) {
  const parsed = readSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ message: "Percakapan tidak ditemukan." }, { status: 400 })
  markConversationRead(parsed.data.partnerId)
  return NextResponse.json({ ok: true })
}
