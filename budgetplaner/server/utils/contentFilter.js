/**
 * Content moderation utility for filtering inappropriate content
 */

// Default list of banned words (this is a simple example - in production, this would be more comprehensive)
const defaultBannedWords = [
  "badword1",
  "badword2",
  "badword3",
  // Add more banned words here
]

// Custom banned words can be loaded from database or environment variables
let customBannedWords = []

/**
 * Initialize the content filter with custom banned words
 * @param {Array} words - Array of custom banned words
 */
const initializeFilter = (words = []) => {
  customBannedWords = words
}

/**
 * Check if text contains banned words
 * @param {string} text - Text to check
 * @returns {boolean} True if text contains banned words
 */
const containsBannedWords = (text) => {
  if (!text) return false
  
  const lowerText = text.toLowerCase()
  const allBannedWords = [...defaultBannedWords, ...customBannedWords]
  
  return allBannedWords.some(word => lowerText.includes(word.toLowerCase()))
}

/**
 * Filter banned words from text
 * @param {string} text - Text to filter
 * @returns {string} Filtered text with banned words replaced by asterisks
 */
const filterText = (text) => {
  if (!text) return text
  
  let filteredText = text
  const allBannedWords = [...defaultBannedWords, ...customBannedWords]
  
  allBannedWords.forEach(word => {
    const regex = new RegExp(word, "gi")
    filteredText = filteredText.replace(regex, "*".repeat(word.length))
  })
  
  return filteredText
}

module.exports = {
  initializeFilter,
  containsBannedWords,
  filterText
}
