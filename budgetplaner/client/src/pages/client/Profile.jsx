import Layout from "../../components/common/Layout"
import ProfileForm from "../../components/profile/ProfileForm"
import TransactionHistory from "../../components/profile/TransactionHistory"
import ActivityHistory from "../../components/profile/ActivityHistory"

const Profile = () => {
  return (
    <Layout title="Profile">
      <div className="grid grid-cols-1 gap-6">
        <ProfileForm />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TransactionHistory />
          <ActivityHistory />
        </div>
      </div>
    </Layout>
  )
}

export default Profile
