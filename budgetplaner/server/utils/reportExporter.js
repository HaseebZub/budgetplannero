/**
 * Utility for exporting data in different formats (CSV, PDF)
 */
const fs = require('fs')
const path = require('path')
const { Parser } = require('json2csv')
const { generatePdf } = require('./pdfGenerator')

/**
 * Export data as CSV
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Name of the file (without extension)
 * @returns {string} Path to the exported file
 */
const exportToCsv = (data, filename) => {
  try {
    // Create fields from the first object's keys
    const fields = Object.keys(data[0] || {})

    // Create parser
    const json2csvParser = new Parser({ fields })

    // Convert to CSV
    const csv = json2csvParser.parse(data)

    // Create directory if it doesn't exist
    const dir = path.join(__dirname, '../exports')
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }

    // Save file
    const filePath = path.join(dir, `${filename}.csv`)
    fs.writeFileSync(filePath, csv)

    return filePath
  } catch (err) {
    console.error('Error exporting to CSV:', err)
    throw err
  }
}

/**
 * Export data as PDF
 * @param {Array} data - Array of objects to export
 * @param {string} title - Title of the report
 * @param {string} filename - Name of the file (without extension)
 * @returns {string} Path to the exported file
 */
const exportToPdf = (data, title, filename) => {
  try {
    // Use the PDF generator to create a PDF file
    return generatePdf(data, title, filename);
  } catch (err) {
    console.error('Error exporting to PDF:', err);
    throw err;
  }
}

/**
 * Process data for export
 * @param {Array} data - Raw data to process
 * @returns {Array} Processed data ready for export
 */
const processDataForExport = (data) => {
  return data.map(item => {
    // Create a new object with processed values
    const processed = {}

    // Process each field
    Object.entries(item).forEach(([key, value]) => {
      // Format dates
      if (value instanceof Date) {
        processed[key] = value.toLocaleString()
      }
      // Format objects/arrays as JSON strings
      else if (typeof value === 'object' && value !== null) {
        processed[key] = JSON.stringify(value)
      }
      // Use value as is
      else {
        processed[key] = value
      }
    })

    return processed
  })
}

module.exports = {
  exportToCsv,
  exportToPdf,
  processDataForExport
}
