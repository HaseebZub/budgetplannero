"use client"

import Modal from "./Modal"

/**
 * Preview Modal component for inline previews
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {function} props.onClose - Function to call when the modal is closed
 * @param {string} props.title - Modal title
 * @param {React.ReactNode} props.children - Preview content
 * @param {string} props.size - Modal size
 * @param {function} props.onAction - Function to call when the action button is clicked
 * @param {string} props.actionText - Text for the action button
 * @param {boolean} props.showAction - Whether to show the action button
 */
const PreviewModal = ({
  isOpen,
  onClose,
  title = "Preview",
  children,
  size = "lg",
  onAction,
  actionText = "Take Action",
  showAction = false
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size={size}>
      <div className="preview-content">
        {children}
      </div>
      
      <div className="mt-6 flex justify-end space-x-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          Close
        </button>
        
        {showAction && (
          <button
            type="button"
            onClick={() => {
              onAction()
              onClose()
            }}
            className="px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-md transition-colors"
          >
            {actionText}
          </button>
        )}
      </div>
    </Modal>
  )
}

export default PreviewModal
