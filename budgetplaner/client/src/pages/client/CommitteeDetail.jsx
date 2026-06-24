"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import Layout from "../../components/common/Layout"
import { useCommittees } from "../../hooks/useCommittees"
import { useAuth } from "../../context/AuthContext"
import {
  ArrowLeftIcon,
  AlertCircleIcon,
  InfoIcon
} from "lucide-react"

const CommitteeDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { getCommittee } = useCommittees()

  const [committee, setCommittee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchCommittee = async () => {
      try {
        setLoading(true)
        setError(null) // Clear any previous errors

        console.log("Fetching committee with ID:", id)

        if (!id) {
          throw new Error("No committee ID provided");
        }

        // Validate ID format (basic check for MongoDB ObjectId)
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
          throw new Error("Invalid committee ID format");
        }

        const data = await getCommittee(id)
        console.log("Committee data received:", data)

        // Validate committee data
        if (!data || !data._id) {
          throw new Error("Invalid committee data received");
        }

        setCommittee(data)
      } catch (err) {
        console.error("Error fetching committee details:", err)
        const errorMessage = err.message || (err.response?.data?.message) || "Unknown error";
        setError(`Failed to load committee details: ${errorMessage}`)
        setCommittee(null) // Ensure committee is null on error
      } finally {
        setLoading(false)
      }
    }

    // Attempt to fetch committee data
    fetchCommittee()

    // Cleanup function
    return () => {
      // Any cleanup needed
    }
  }, [id, getCommittee])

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

  if (loading) {
    return (
      <Layout title="Committee Details">
        <div className="flex flex-col items-center justify-center p-12 min-h-[60vh]">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-primary rounded-full animate-spin mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400 animate-pulse mt-4 font-medium">Loading committee details...</p>
        </div>
      </Layout>
    )
  }

  if (error || !committee) {
    return (
      <Layout title="Committee Details">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-2xl mx-auto">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
              <AlertCircleIcon size={32} className="text-red-500 dark:text-red-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Unable to Load Committee</h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md">{error || "Committee not found"}</p>
          </div>

          <div className="mb-8 text-left bg-gray-50 dark:bg-gray-700/50 p-5 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex items-center mb-3">
              <InfoIcon size={18} className="text-blue-500 dark:text-blue-400 mr-2" />
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Debug Information</p>
            </div>
            <div className="space-y-2 pl-6">
              <p className="text-xs text-gray-600 dark:text-gray-400">Committee ID: <span className="font-mono bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded">{id || "Not provided"}</span></p>
              <p className="text-xs text-gray-600 dark:text-gray-400">User authenticated: <span className={`font-medium ${user ? "text-green-500 dark:text-green-400" : "text-red-500 dark:text-red-400"}`}>{user ? "Yes" : "No"}</span></p>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => navigate("/committees")}
              className="inline-flex items-center px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-md transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              <ArrowLeftIcon size={16} className="mr-2" />
              Back to Committees
            </button>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title="Committee Details">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-2xl mx-auto">
        <div className="flex flex-col items-center text-center mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Committee Details</h3>
          <p className="text-gray-600 dark:text-gray-400 max-w-md">Simplified view for debugging</p>
        </div>

        {committee && (
          <div className="mb-8 text-left bg-gray-50 dark:bg-gray-700/50 p-5 rounded-lg border border-gray-200 dark:border-gray-700">
            <h4 className="font-medium text-lg mb-4">Committee Information</h4>

            <div className="space-y-3">
              <p className="text-gray-700 dark:text-gray-300">
                <span className="font-medium">Name:</span> {committee.name}
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <span className="font-medium">Type:</span> {committee.type}
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <span className="font-medium">Status:</span> {committee.status}
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <span className="font-medium">Amount:</span> ${committee.amount.toFixed(2)}
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <span className="font-medium">Start Date:</span> {formatDate(committee.startDate)}
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <span className="font-medium">End Date:</span> {formatDate(committee.endDate)}
              </p>
              <p className="text-gray-700 dark:text-gray-300">
                <span className="font-medium">Members:</span> {committee.members.length}
              </p>
            </div>
          </div>
        )}

        <div className="flex justify-center">
          <button
            onClick={() => navigate("/committees")}
            className="inline-flex items-center px-5 py-2.5 bg-primary hover:bg-primary-dark text-white rounded-md transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <ArrowLeftIcon size={16} className="mr-2" />
            Back to Committees
          </button>
        </div>
      </div>
    </Layout>
  )
}

export default CommitteeDetail
