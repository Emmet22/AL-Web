import { useParams } from 'react-router'

import ApplicationDetails from '../../components/applications/ApplicationDetails'
import BrokerMessagesPanel from '../../components/messaging/BrokerMessagesPanel'

export default function BrokerApplicationDetails() {
  const { id } = useParams()

  return (
    <div className="space-y-6">
      <ApplicationDetails
        backPath="/broker/applications"
        backLabel="Back to Applications"
      />

      {id && <BrokerMessagesPanel applicationId={id} />}
    </div>
  )
}