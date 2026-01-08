const db = require('../models');
const { parseCSV, validateCSVRow } = require('../services/csvParser');
const fs = require('fs');
const path = require('path');

const uploadInventory = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No CSV file uploaded' });
  }

  const filePath = req.file.path;
  let processedCount = 0;
  let errorCount = 0;
  const errors = [];

  try {
    // Parse CSV file
    const records = await parseCSV(filePath);

    if (records.length === 0) {
      // Clean up file
      fs.unlinkSync(filePath);
      return res.status(400).json({ error: 'CSV file is empty' });
    }

    // Process each row
    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNumber = i + 2; // +2 because CSV has header and is 1-indexed

      try {
        // Validate row
        const validatedRow = validateCSVRow(row);

        // Find or create Store
        const [store, storeCreated] = await db.Store.findOrCreate({
          where: { name: validatedRow.store_name },
          defaults: {
            name: validatedRow.store_name,
            address: validatedRow.store_address,
            logo: validatedRow.logo
          }
        });

        // Update store address and logo if they changed
        if (!storeCreated) {
          if (store.address !== validatedRow.store_address) {
            store.address = validatedRow.store_address;
          }
          if (validatedRow.logo && store.logo !== validatedRow.logo) {
            store.logo = validatedRow.logo;
          }
          await store.save();
        }

        // Find or create Author
        const [author] = await db.Author.findOrCreate({
          where: { name: validatedRow.author_name },
          defaults: {
            name: validatedRow.author_name
          }
        });

        // Find or create Book
        const [book] = await db.Book.findOrCreate({
          where: {
            name: validatedRow.book_name,
            author_id: author.id
          },
          defaults: {
            name: validatedRow.book_name,
            pages: validatedRow.pages,
            author_id: author.id
          }
        });

        // Update book pages if changed
        if (book.pages !== validatedRow.pages) {
          book.pages = validatedRow.pages;
          await book.save();
        }

        // Find or create StoreBook relationship
        const [storeBook, storeBookCreated] = await db.StoreBook.findOrCreate({
          where: {
            store_id: store.id,
            book_id: book.id
          },
          defaults: {
            store_id: store.id,
            book_id: book.id,
            price: validatedRow.price,
            copies: 1,
            sold_out: false
          }
        });

        if (!storeBookCreated) {
          // If StoreBook exists, increment copies and update price
          storeBook.copies += 1;
          storeBook.price = validatedRow.price;
          await storeBook.save();
        }

        processedCount++;
      } catch (error) {
        errorCount++;
        errors.push({
          row: rowNumber,
          error: error.message
        });
      }
    }

    // Clean up uploaded file
    fs.unlinkSync(filePath);

    res.status(200).json({
      message: 'Inventory upload completed',
      processed: processedCount,
      errors: errorCount,
      errorDetails: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    next(error);
  }
};

module.exports = {
  uploadInventory
};

