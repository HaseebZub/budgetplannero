"use client"

import Modal from "./Modal"

/**
 * Form Modal component for editing records
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {function} props.onClose - Function to call when the modal is closed
 * @param {string} props.title - Modal title
 * @param {React.ReactNode} props.children - Form content
 * @param {function} props.onSubmit - Function to call when the form is submitted
 * @param {string} props.submitText - Text for the submit button
 * @param {string} props.cancelText - Text for the cancel button
 * @param {string} props.size - Modal size
 * @param {string} props.error - Error message to display
 */
const FormModal = ({
  isOpen,
  onClose,
  title = "Edit Record",
  children,
  onSubmit,
  submitText = "Save Changes",
  cancelText = "Cancel",
  size = "md",
  error = ""
}) => {
  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(e)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size={size}>
      {error && (
        <div className="mb-4 p-2 bg-red-100 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        {children}
        
        <div className="mt-6 flex justify-end space-x-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            {cancelText}
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-md transition-colors"
          >
            {submitText}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default FormModal
