import PartneroDashboard from "@/components/partnero-dashboard"
import { getContracts, getMessages, getPartners, getProposals, getSettings } from "@/lib/data/partnero"

export const dynamic = "force-dynamic"

export default function Page() {
  return (
    <PartneroDashboard
      initialData={{
        partners: getPartners(),
        contracts: getContracts(),
        proposals: getProposals(),
        messages: getMessages(),
        settings: getSettings(),
      }}
    />
  )
}
