import { useParams } from 'react-router'

import ApplicationDetails from '../../components/applications/ApplicationDetails'
import BlockchainSettlementPanel from '../../components/blockchain/BlockchainSettlementPanel'

export default function UnderwriterApplicationDetails() {
  const { id } = useParams()

  return (
    <div className="space-y-6">
      <ApplicationDetails
        backPath="/underwriter/pipeline"
        backLabel="Back to Pipeline"
        showWorkflowActions={true}
        showAuditExport={true}
      />

      {id && (
        <BlockchainSettlementPanel applicationId={id} />
      )}
    </div>
  )
}