"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import Layout from "../../components/common/Layout"
import { useCommittees } from "../../hooks/useCommittees"
import { ArrowLeftIcon } from "lucide-react"

const CommitteeDebug = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getCommittee } = useCommittees()

  const [committee, setCommittee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [debugInfo, setDebugInfo] = useState({
    paramsReceived: false,
    apiCallMade: false,
    dataReceived: false,
    renderAttempted: false
  })

  useEffect(() => {
    const fetchCommittee = async () => {
      try {
        setLoading(true)
        setError(null) // Clear any previous errors

        // Update debug info for parameter reception
        const hasId = !!id;
        setDebugInfo(prev => ({ ...prev, paramsReceived: hasId }))
        console.log("Debug: Received ID parameter:", hasId ? id : "none")

        if (!id) {
          throw new Error("No committee ID provided");
        }

        // Validate ID format (basic check for MongoDB ObjectId)
        const isValidIdFormat = /^[0-9a-fA-F]{24}$/.test(id);
        if (!isValidIdFormat) {
          console.log("Debug: Invalid ID format:", id);
          throw new Error("Invalid committee ID format");
        }

        console.log("Debug: Fetching committee with ID:", id)
        setDebugInfo(prev => ({ ...prev, apiCallMade: true }))

        // Make the API call
        const data = await getCommittee(id)
        console.log("Debug: Committee data received:", data)

        // Validate committee data
        if (!data || !data._id) {
          throw new Error("Invalid committee data received");
        }

        setCommittee(data)
        setDebugInfo(prev => ({ ...prev, dataReceived: true }))
      } catch (err) {
        console.error("Debug: Error fetching committee details:", err)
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
      console.log("Debug: Cleaning up committee debug component")
    }
  }, [id, getCommittee])

  useEffect(() => {
    setDebugInfo(prev => ({ ...prev, renderAttempted: true }))
  }, [committee])

  return (
    <Layout title="Committee Debug">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-2xl mx-auto">
        <div className="flex flex-col items-center text-center mb-6">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Committee Debug Page</h3>
          <p className="text-gray-600 dark:text-gray-400 max-w-md">This page helps diagnose rendering issues</p>
        </div>

        <div className="mb-8 text-left bg-gray-50 dark:bg-gray-700/50 p-5 rounded-lg border border-gray-200 dark:border-gray-700">
          <h4 className="font-medium text-lg mb-4">Debug Information</h4>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-700 dark:text-gray-300">URL Parameters Received:</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${debugInfo.paramsReceived ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                {debugInfo.paramsReceived ? 'Yes' : 'No'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-700 dark:text-gray-300">API Call Attempted:</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${debugInfo.apiCallMade ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                {debugInfo.apiCallMade ? 'Yes' : 'No'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-700 dark:text-gray-300">Data Successfully Received:</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${debugInfo.dataReceived ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                {debugInfo.dataReceived ? 'Yes' : 'No'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-700 dark:text-gray-300">Render Attempted:</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${debugInfo.renderAttempted ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                {debugInfo.renderAttempted ? 'Yes' : 'No'}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-8 text-left bg-gray-50 dark:bg-gray-700/50 p-5 rounded-lg border border-gray-200 dark:border-gray-700">
          <h4 className="font-medium text-lg mb-4">Committee Data</h4>

          {loading ? (
            <p className="text-gray-500 dark:text-gray-400">Loading...</p>
          ) : error ? (
            <p className="text-red-500 dark:text-red-400">{error}</p>
          ) : committee ? (
            <div className="space-y-2">
              <p className="text-gray-700 dark:text-gray-300">
                <span className="font-medium">ID:</span> {committee._id}
              </p>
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
                <span className="font-medium">Members:</span> {committee.members?.length || 0}
              </p>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">No committee data available</p>
          )}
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

export default CommitteeDebug
