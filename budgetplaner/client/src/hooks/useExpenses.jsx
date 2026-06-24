"use client"

import { useState, useEffect, useCallback } from "react"
import api from "../utils/api"

export const useExpenses = () => {
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true)
      const res = await api.get("/expenses")
      setExpenses(res.data)
      setError(null)
    } catch (err) {
      setError("Failed to fetch expenses")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchExpenses()
  }, [fetchExpenses])

  const addExpense = async (expenseData) => {
    try {
      setLoading(true)
      const res = await api.post("/expenses", expenseData)
      setExpenses((prev) => [...prev, res.data])
      return res.data
    } catch (err) {
      setError("Failed to add expense")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const updateExpense = async (id, expenseData) => {
    try {
      setLoading(true)
      const res = await api.put(`/expenses/${id}`, expenseData)
      setExpenses((prev) => prev.map((expense) => (expense._id === id ? res.data : expense)))
      return res.data
    } catch (err) {
      setError("Failed to update expense")
      throw err
    } finally {
      setLoading(false)
    }
  }

  const deleteExpense = async (id) => {
    try {
      setLoading(true)
      await api.delete(`/expenses/${id}`)
      setExpenses((prev) => prev.filter((expense) => expense._id !== id))
    } catch (err) {
      setError("Failed to delete expense")
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    expenses,
    loading,
    error,
    addExpense,
    updateExpense,
    deleteExpense,
    refreshExpenses: fetchExpenses,
  }
}
