import Layout from "../../components/common/Layout"
import BudgetSummary from "../../components/dashboard/BudgetSummary"
import ExpenseForm from "../../components/dashboard/ExpenseForm"
import ExpenseList from "../../components/dashboard/ExpenseList"
import ExpenseChart from "../../components/dashboard/ExpenseChart"

const Dashboard = () => {
  return (
    <Layout title="Dashboard">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <BudgetSummary />
        </div>

        <div>
          <ExpenseForm />
        </div>

        <div className="lg:col-span-2">
          <ExpenseChart />
        </div>

        <div className="lg:col-span-3">
          <ExpenseList />
        </div>
      </div>
    </Layout>
  )
}

export default Dashboard
