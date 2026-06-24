import Layout from "../../components/common/Layout"
import ActivityLogsList from "../../components/admin/ActivityLogs"
import ContentModeration from "../../components/admin/ContentModeration"

const ActivityLogsPage = () => {
  return (
    <Layout title="Activity Logs & Moderation">
      <div className="space-y-6">
        <ActivityLogsList />
        <ContentModeration />
      </div>
    </Layout>
  )
}

export default ActivityLogsPage
