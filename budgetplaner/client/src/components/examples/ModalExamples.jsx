"use client"

import { useState } from "react"
import Modal from "../common/Modal"
import FormModal from "../common/FormModal"
import ConfirmationModal from "../common/ConfirmationModal"
import PreviewModal from "../common/PreviewModal"
import { PlusIcon, EyeIcon, TrashIcon, CheckIcon } from "lucide-react"

const ModalExamples = () => {
  // Basic modal state
  const [basicModalOpen, setBasicModalOpen] = useState(false)
  
  // Form modal state
  const [formModalOpen, setFormModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  })
  const [formError, setFormError] = useState("")
  
  // Confirmation modal states
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [approveModalOpen, setApproveModalOpen] = useState(false)
  
  // Preview modal state
  const [previewModalOpen, setPreviewModalOpen] = useState(false)
  const [previewData] = useState({
    title: "Sample Report",
    date: new Date().toLocaleDateString(),
    content: "This is a sample report content that would be displayed in a preview modal. It could contain charts, tables, or other rich content."
  })

  // Form handlers
  const handleFormChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    
    // Validate form
    if (!formData.name || !formData.email) {
      setFormError("Name and email are required")
      return
    }
    
    // Process form submission
    console.log("Form submitted:", formData)
    setFormModalOpen(false)
    setFormError("")
  }

  // Confirmation handlers
  const handleDelete = () => {
    console.log("Item deleted")
    // Perform delete action
  }

  const handleApprove = () => {
    console.log("Item approved")
    // Perform approve action
  }

  // Preview action handler
  const handlePreviewAction = () => {
    console.log("Action taken on preview")
    // Perform action based on preview
  }

  return (
    <div className="space-y-8">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Modal Examples</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Click the buttons below to see different types of modals in action.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Basic Modal */}
          <button
            onClick={() => setBasicModalOpen(true)}
            className="flex items-center justify-center gap-2 p-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <PlusIcon size={18} />
            Basic Modal
          </button>

          {/* Form Modal */}
          <button
            onClick={() => setFormModalOpen(true)}
            className="flex items-center justify-center gap-2 p-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
          >
            <PlusIcon size={18} />
            Form Modal
          </button>

          {/* Delete Confirmation Modal */}
          <button
            onClick={() => setDeleteModalOpen(true)}
            className="flex items-center justify-center gap-2 p-3 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            <TrashIcon size={18} />
            Delete Confirmation
          </button>

          {/* Approve Confirmation Modal */}
          <button
            onClick={() => setApproveModalOpen(true)}
            className="flex items-center justify-center gap-2 p-3 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 transition-colors"
          >
            <CheckIcon size={18} />
            Approve Confirmation
          </button>

          {/* Preview Modal */}
          <button
            onClick={() => setPreviewModalOpen(true)}
            className="flex items-center justify-center gap-2 p-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
          >
            <EyeIcon size={18} />
            Preview Modal
          </button>
        </div>
      </div>

      {/* Basic Modal */}
      <Modal
        isOpen={basicModalOpen}
        onClose={() => setBasicModalOpen(false)}
        title="Basic Modal"
      >
        <div className="space-y-4">
          <p className="text-gray-700 dark:text-gray-300">
            This is a basic modal that can be used for simple content display or notifications.
          </p>
          <p className="text-gray-700 dark:text-gray-300">
            It has a close button in the header and can be closed by clicking outside or pressing ESC.
          </p>
        </div>
      </Modal>

      {/* Form Modal */}
      <FormModal
        isOpen={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        title="Contact Form"
        onSubmit={handleFormSubmit}
        error={formError}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleFormChange}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message</label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleFormChange}
              rows={4}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>
      </FormModal>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Item"
        message="Are you sure you want to delete this item? This action cannot be undone."
        onConfirm={handleDelete}
        confirmText="Delete"
        type="danger"
      />

      {/* Approve Confirmation Modal */}
      <ConfirmationModal
        isOpen={approveModalOpen}
        onClose={() => setApproveModalOpen(false)}
        title="Approve Item"
        message="Are you sure you want to approve this item? This will make it visible to all users."
        onConfirm={handleApprove}
        confirmText="Approve"
        type="success"
      />

      {/* Preview Modal */}
      <PreviewModal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        title={previewData.title}
        onAction={handlePreviewAction}
        actionText="Download Report"
        showAction={true}
      >
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-700 pb-2">
            <h3 className="text-lg font-medium text-gray-800 dark:text-white">{previewData.title}</h3>
            <span className="text-sm text-gray-500 dark:text-gray-400">{previewData.date}</span>
          </div>
          
          <div className="prose dark:prose-invert max-w-none">
            <p>{previewData.content}</p>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Sample Chart</h4>
            <div className="h-40 bg-gray-200 dark:bg-gray-600 rounded flex items-center justify-center">
              <span className="text-gray-500 dark:text-gray-400">Chart Placeholder</span>
            </div>
          </div>
        </div>
      </PreviewModal>
    </div>
  )
}

export default ModalExamples
