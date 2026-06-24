import Layout from "../../components/common/Layout"
import ActivityHistory from "../../components/profile/ActivityHistory"

const ActivityHistoryPage = () => {
  return (
    <Layout title="Activity History">
      <div className="grid grid-cols-1 gap-6">
        <ActivityHistory />
      </div>
    </Layout>
  )
}

export default ActivityHistoryPage
