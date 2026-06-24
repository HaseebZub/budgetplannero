"use client"

import Layout from "../../components/common/Layout"
import ModalExamples from "../../components/examples/ModalExamples"

const ModalExamplesPage = () => {
  return (
    <Layout title="Modal Examples">
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Modal Popups for Quick Actions</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            Modals are used to perform quick actions without navigating away from the current page:
          </p>
          <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-1 ml-4 mb-4">
            <li>Editing records</li>
            <li>Confirmations (Delete/Approve)</li>
            <li>Inline previews</li>
          </ul>
          <p className="text-gray-600 dark:text-gray-400">
            This approach reduces page reloads and improves the overall user experience.
          </p>
        </div>
        
        <ModalExamples />
      </div>
    </Layout>
  )
}

export default ModalExamplesPage
