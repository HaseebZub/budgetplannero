import { Link } from "react-router-dom"
import { UsersIcon, CalendarIcon, DollarSignIcon, ArrowRightIcon } from "lucide-react"

const CommitteeCard = ({ committee }) => {
  // Ensure committee object exists and has required properties
  if (!committee || !committee._id) {
    console.error("Invalid committee data:", committee);
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden p-5">
        <p className="text-red-500 dark:text-red-400">Invalid committee data</p>
      </div>
    );
  }

  const { _id, name, type, amount, startDate, endDate, members = [], status } = committee

  // Calculate progress with error handling
  let progress = 0;
  try {
    const startDateObj = new Date(startDate || Date.now())
    const endDateObj = new Date(endDate || Date.now())
    const currentDate = new Date()

    const totalDuration = endDateObj - startDateObj
    const elapsedDuration = currentDate - startDateObj
    progress = Math.min(Math.max((elapsedDuration / totalDuration) * 100, 0), 100)
  } catch (err) {
    console.error("Error calculating committee progress:", err);
    progress = 0;
  }

  // Format dates with error handling
  const formatDate = (dateString) => {
    try {
      if (!dateString) return "N/A";
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? "Invalid date" : date.toLocaleDateString();
    } catch (err) {
      console.error("Error formatting date:", err);
      return "Error";
    }
  }

  // Get status color
  const getStatusColor = () => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400"
    }
  }

  // Get type label
  const getTypeLabel = () => {
    switch (type) {
      case "weekly":
        return "Weekly"
      case "monthly":
        return "Monthly"
      case "yearly":
        return "Yearly"
      default:
        return type
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{name}</h3>
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor()}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <CalendarIcon size={16} className="mr-2" />
            <span>{getTypeLabel()} Committee</span>
          </div>

          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <DollarSignIcon size={16} className="mr-2" />
            <span>
              ${amount.toFixed(2)} per {type.slice(0, -2)}
            </span>
          </div>

          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <UsersIcon size={16} className="mr-2" />
            <span>{members.length} members</span>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
            <span>{formatDate(startDate)}</span>
            <span>{formatDate(endDate)}</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div className="bg-primary h-2 rounded-full" style={{ width: `${progress}%` }}></div>
          </div>
        </div>

        <Link
          to={`/committees/${_id}`}
          className="flex items-center justify-center w-full p-2 bg-primary hover:bg-primary-dark text-white rounded-md transition-colors"
        >
          View Details
          <ArrowRightIcon size={16} className="ml-1" />
        </Link>
      </div>
    </div>
  )
}

export default CommitteeCard
