const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const generateStoreReport = async (store, topBooks, topAuthors, outputPath) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);

      // Header with store logo and name
      if (store.logo) {
        try {
          // Try to decode base64 logo if it's base64 encoded
          let logoBuffer;
          if (store.logo.startsWith('data:image')) {
            const base64Data = store.logo.split(',')[1];
            logoBuffer = Buffer.from(base64Data, 'base64');
          } else if (store.logo.startsWith('http://') || store.logo.startsWith('https://')) {
            // If it's a URL, we'll just show the store name
            logoBuffer = null;
          } else {
            // Try to read as file path or use as base64
            logoBuffer = Buffer.from(store.logo, 'base64');
          }

          if (logoBuffer) {
            doc.image(logoBuffer, 50, 50, { width: 100, height: 100 });
          }
        } catch (error) {
          // If logo processing fails, continue without logo
          console.warn('Could not process store logo:', error.message);
        }
      }

      // Store name
      doc.fontSize(24)
         .font('Helvetica-Bold')
         .text(store.name, 50, store.logo ? 160 : 50);

      // Store address
      doc.fontSize(12)
         .font('Helvetica')
         .text(store.address, 50, store.logo ? 190 : 80);

      // Report date
      const reportDate = new Date().toISOString().split('T')[0];
      doc.fontSize(10)
         .font('Helvetica-Oblique')
         .text(`Report Date: ${reportDate}`, 50, store.logo ? 220 : 110);

      let yPosition = store.logo ? 280 : 170;

      // Top 5 Priciest Books section
      doc.fontSize(18)
         .font('Helvetica-Bold')
         .text('Top 5 Priciest Books', 50, yPosition);
      
      yPosition += 30;

      if (topBooks.length === 0) {
        doc.fontSize(12)
           .font('Helvetica')
           .text('No books available in inventory.', 50, yPosition);
        yPosition += 20;
      } else {
        topBooks.forEach((book, index) => {
          doc.fontSize(14)
             .font('Helvetica-Bold')
             .text(`${index + 1}. ${book.name}`, 50, yPosition);
          
          yPosition += 20;

          doc.fontSize(11)
             .font('Helvetica')
             .text(`   Author: ${book.author.name}`, 50, yPosition);
          
          yPosition += 15;

          doc.fontSize(11)
             .text(`   Price: $${parseFloat(book.price).toFixed(2)}`, 50, yPosition);
          
          yPosition += 15;

          doc.fontSize(11)
             .text(`   Pages: ${book.pages}`, 50, yPosition);
          
          yPosition += 15;

          doc.fontSize(11)
             .text(`   Copies: ${book.copies}`, 50, yPosition);
          
          yPosition += 25;
        });
      }

      // Top 5 Prolific Authors section
      yPosition += 20;
      doc.fontSize(18)
         .font('Helvetica-Bold')
         .text('Top 5 Prolific Authors', 50, yPosition);
      
      yPosition += 30;

      if (topAuthors.length === 0) {
        doc.fontSize(12)
           .font('Helvetica')
           .text('No authors with available books.', 50, yPosition);
      } else {
        topAuthors.forEach((author, index) => {
          doc.fontSize(14)
             .font('Helvetica-Bold')
             .text(`${index + 1}. ${author.name}`, 50, yPosition);
          
          yPosition += 20;

          doc.fontSize(11)
             .font('Helvetica')
             .text(`   Available Books: ${author.bookCount}`, 50, yPosition);
          
          yPosition += 25;
        });
      }

      doc.end();

      stream.on('finish', () => {
        resolve(outputPath);
      });

      stream.on('error', (error) => {
        reject(error);
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generateStoreReport
};

