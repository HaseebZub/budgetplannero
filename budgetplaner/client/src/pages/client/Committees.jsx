"use client"

import { useState } from "react"
import Layout from "../../components/common/Layout"
import CommitteeCard from "../../components/committees/CommitteeCard"
import CommitteeForm from "../../components/committees/CommitteeForm"
import { useCommittees } from "../../hooks/useCommittees"
import { PlusIcon, FilterIcon } from "lucide-react"

const Committees = () => {
  const { committees, loading, error } = useCommittees()
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState("all")

  // Ensure committees is an array before filtering
  const committeesArray = Array.isArray(committees) ? committees : [];

  const filteredCommittees = committeesArray.filter((committee) => {
    if (!committee || !committee.status) return false;
    if (filter === "all") return true;
    return committee.status === filter;
  })

  return (
    <Layout title="Committees">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-md transition-colors"
          >
            <PlusIcon size={16} className="mr-2" />
            Create Committee
          </button>

          <div className="flex items-center space-x-2">
            <FilterIcon size={16} className="text-gray-500 dark:text-gray-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Committees</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="w-12 h-12 border-4 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-500 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-xl font-medium text-gray-800 dark:text-white mb-2">Error Loading Committees</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-md transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Retry
          </button>
        </div>
      ) : filteredCommittees.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center">
          <h3 className="text-xl font-medium text-gray-800 dark:text-white mb-2">No Committees Found</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {filter === "all"
              ? "You haven't joined any committees yet. Create one to get started!"
              : `No ${filter} committees found.`}
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-md transition-colors"
          >
            <PlusIcon size={16} className="mr-2" />
            Create Committee
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCommittees.map((committee) => (
            <CommitteeCard key={committee._id} committee={committee} />
          ))}
        </div>
      )}

      {showForm && <CommitteeForm onClose={() => setShowForm(false)} />}
    </Layout>
  )
}

export default Committees
