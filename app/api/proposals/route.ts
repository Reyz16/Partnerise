import { NextResponse } from "next/server"
import { z } from "zod"
import { getProposals, updateProposal } from "@/lib/data/partnero"

const updateSchema = z.object({ id: z.number().int().positive(), status: z.enum(["Disetujui", "Ditolak"]) })

export async function GET() {
  return NextResponse.json(getProposals())
}

export async function PATCH(request: Request) {
  const parsed = updateSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ message: "Perubahan proposal tidak dapat diproses." }, { status: 400 })
  const proposal = updateProposal(parsed.data.id, parsed.data.status)
  if (!proposal) return NextResponse.json({ message: "Proposal tidak ditemukan." }, { status: 404 })
  return NextResponse.json(proposal)
}
