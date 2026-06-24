/**
 * Utility for generating PDF reports
 */
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

/**
 * Generate a PDF report from data
 * @param {Array} data - Array of objects to include in the report
 * @param {string} title - Title of the report
 * @param {string} filename - Name of the file (without extension)
 * @returns {string} Path to the generated PDF file
 */
const generatePdf = (data, title, filename) => {
  try {
    // Create directory if it doesn't exist
    const dir = path.join(__dirname, '../exports');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    // Create file path
    const filePath = path.join(dir, `${filename}.pdf`);
    
    // Create a new PDF document
    const doc = new PDFDocument({
      margin: 50,
      size: 'A4'
    });
    
    // Pipe the PDF to a file
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);
    
    // Add title
    doc.fontSize(20)
       .font('Helvetica-Bold')
       .text(title, { align: 'center' });
    
    doc.moveDown();
    
    // Add generation date
    doc.fontSize(10)
       .font('Helvetica')
       .text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
    
    doc.moveDown(2);
    
    // If no data, show a message
    if (!data || data.length === 0) {
      doc.fontSize(12)
         .text('No data available for this report.', { align: 'center' });
      doc.end();
      return filePath;
    }
    
    // Get column headers from the first object
    const headers = Object.keys(data[0]);
    
    // Calculate column widths (distribute evenly)
    const tableWidth = 500; // Width of the table in points
    const columnWidth = tableWidth / headers.length;
    
    // Draw table header
    doc.fontSize(10)
       .font('Helvetica-Bold');
    
    let xPos = 50; // Starting x position
    headers.forEach(header => {
      // Format header text (capitalize and replace underscores with spaces)
      const formattedHeader = header
        .replace(/_/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
      
      doc.text(formattedHeader, xPos, doc.y, {
        width: columnWidth,
        align: 'left'
      });
      xPos += columnWidth;
    });
    
    doc.moveDown();
    doc.font('Helvetica');
    
    // Draw horizontal line
    doc.moveTo(50, doc.y)
       .lineTo(550, doc.y)
       .stroke();
    
    doc.moveDown(0.5);
    
    // Draw table rows
    data.forEach((row, rowIndex) => {
      // Check if we need a new page
      if (doc.y > 700) {
        doc.addPage();
        
        // Redraw the header on the new page
        doc.fontSize(10)
           .font('Helvetica-Bold');
        
        xPos = 50;
        headers.forEach(header => {
          const formattedHeader = header
            .replace(/_/g, ' ')
            .replace(/\b\w/g, l => l.toUpperCase());
          
          doc.text(formattedHeader, xPos, 50, {
            width: columnWidth,
            align: 'left'
          });
          xPos += columnWidth;
        });
        
        doc.moveDown();
        doc.font('Helvetica');
        
        // Draw horizontal line
        doc.moveTo(50, doc.y)
           .lineTo(550, doc.y)
           .stroke();
        
        doc.moveDown(0.5);
      }
      
      // Draw row
      let rowY = doc.y;
      let maxRowHeight = 0;
      
      // First pass: calculate the maximum height needed for this row
      headers.forEach((header, colIndex) => {
        const cellValue = row[header] !== null && row[header] !== undefined ? row[header].toString() : '';
        const textHeight = doc.heightOfString(cellValue, {
          width: columnWidth - 5,
          align: 'left'
        });
        maxRowHeight = Math.max(maxRowHeight, textHeight);
      });
      
      // Second pass: draw the cells
      xPos = 50;
      headers.forEach((header, colIndex) => {
        const cellValue = row[header] !== null && row[header] !== undefined ? row[header].toString() : '';
        doc.text(cellValue, xPos, rowY, {
          width: columnWidth - 5,
          align: 'left'
        });
        xPos += columnWidth;
      });
      
      doc.y = rowY + maxRowHeight + 5;
      
      // Add alternating row background
      if (rowIndex % 2 === 1) {
        doc.rect(50, rowY - 2, tableWidth, maxRowHeight + 4)
           .fill('#f5f5f5');
        
        // Redraw the text since it was covered by the background
        xPos = 50;
        headers.forEach((header, colIndex) => {
          const cellValue = row[header] !== null && row[header] !== undefined ? row[header].toString() : '';
          doc.fillColor('black').text(cellValue, xPos, rowY, {
            width: columnWidth - 5,
            align: 'left'
          });
          xPos += columnWidth;
        });
      }
      
      // Draw a light horizontal line after each row
      doc.moveTo(50, doc.y)
         .lineTo(550, doc.y)
         .strokeColor('#cccccc')
         .stroke();
      
      doc.moveDown(0.5);
    });
    
    // Add page numbers
    const totalPages = doc.bufferedPageRange().count;
    for (let i = 0; i < totalPages; i++) {
      doc.switchToPage(i);
      doc.fontSize(8)
         .text(
           `Page ${i + 1} of ${totalPages}`,
           50,
           doc.page.height - 50,
           { align: 'center' }
         );
    }
    
    // Finalize the PDF
    doc.end();
    
    return filePath;
  } catch (err) {
    console.error('Error generating PDF:', err);
    throw err;
  }
};

module.exports = {
  generatePdf
};
