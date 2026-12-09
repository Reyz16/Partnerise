import { NextResponse } from "next/server"
import { z } from "zod"
import { createContract, getContracts } from "@/lib/data/partnero"

const contractSchema = z.object({
  partnerId: z.number().int().positive(),
  title: z.string().trim().min(1).max(160),
  amount: z.number().positive().finite(),
  startDate: z.iso.date(),
  endDate: z.iso.date(),
}).refine(value => value.endDate > value.startDate, { message: "Tanggal berakhir harus setelah tanggal mulai." })

export async function GET() {
  return NextResponse.json(getContracts())
}

export async function POST(request: Request) {
  const parsed = contractSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ message: "Periksa kembali data kontrak dan tanggalnya." }, { status: 400 })
  return NextResponse.json(createContract(parsed.data), { status: 201 })
}
