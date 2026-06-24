"use client"

import Modal from "./Modal"
import { AlertTriangleIcon, CheckIcon } from "lucide-react"

/**
 * Confirmation Modal component for delete/approve actions
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {function} props.onClose - Function to call when the modal is closed
 * @param {string} props.title - Modal title
 * @param {string} props.message - Confirmation message
 * @param {function} props.onConfirm - Function to call when the action is confirmed
 * @param {string} props.confirmText - Text for the confirm button
 * @param {string} props.cancelText - Text for the cancel button
 * @param {string} props.type - Type of confirmation (danger, warning, success)
 */
const ConfirmationModal = ({
  isOpen,
  onClose,
  title = "Confirm Action",
  message = "Are you sure you want to proceed with this action?",
  onConfirm,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "danger"
}) => {
  // Determine button and icon styles based on type
  const styles = {
    danger: {
      icon: <AlertTriangleIcon size={24} className="text-red-500" />,
      confirmButton: "bg-red-600 hover:bg-red-700 text-white",
    },
    warning: {
      icon: <AlertTriangleIcon size={24} className="text-yellow-500" />,
      confirmButton: "bg-yellow-600 hover:bg-yellow-700 text-white",
    },
    success: {
      icon: <CheckIcon size={24} className="text-green-500" />,
      confirmButton: "bg-green-600 hover:bg-green-700 text-white",
    },
    info: {
      icon: <AlertTriangleIcon size={24} className="text-blue-500" />,
      confirmButton: "bg-blue-600 hover:bg-blue-700 text-white",
    }
  }

  const currentStyle = styles[type] || styles.danger

  const handleConfirm = () => {
    onConfirm()
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="flex flex-col items-center text-center mb-6">
        <div className="mb-4">
          {currentStyle.icon}
        </div>
        <p className="text-gray-700 dark:text-gray-300">{message}</p>
      </div>
      
      <div className="flex justify-end space-x-3">
        <button
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          {cancelText}
        </button>
        <button
          onClick={handleConfirm}
          className={`px-4 py-2 rounded-md transition-colors ${currentStyle.confirmButton}`}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  )
}

export default ConfirmationModal
