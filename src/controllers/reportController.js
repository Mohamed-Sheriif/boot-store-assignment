const db = require('../models');
const { generateStoreReport } = require('../services/pdfGenerator');
const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');

const downloadReport = async (req, res, next) => {
  try {
    const storeId = parseInt(req.params.id);

    if (isNaN(storeId)) {
      return res.status(400).json({ error: 'Invalid store ID' });
    }

    // Find store
    const store = await db.Store.findByPk(storeId);

    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Query top 5 priciest books
    const topBooks = await db.StoreBook.findAll({
      where: {
        store_id: storeId,
        sold_out: false,
        copies: { [Op.gt]: 0 }
      },
      include: [
        {
          model: db.Book,
          as: 'book',
          include: [
            {
              model: db.Author,
              as: 'author'
            }
          ]
        }
      ],
      order: [['price', 'DESC']],
      limit: 5
    });

    // Format books for PDF
    const formattedBooks = topBooks.map(sb => ({
      name: sb.book.name,
      author: sb.book.author,
      price: sb.price,
      pages: sb.book.pages,
      copies: sb.copies
    }));

    // Query top 5 prolific authors (by book count in this store)
    const topAuthorsData = await db.StoreBook.findAll({
      where: {
        store_id: storeId,
        sold_out: false,
        copies: { [Op.gt]: 0 }
      },
      include: [
        {
          model: db.Book,
          as: 'book',
          include: [
            {
              model: db.Author,
              as: 'author'
            }
          ]
        }
      ],
      attributes: []
    });

    // Count books per author
    const authorCounts = {};
    topAuthorsData.forEach(sb => {
      const authorId = sb.book.author.id;
      const authorName = sb.book.author.name;
      if (!authorCounts[authorId]) {
        authorCounts[authorId] = {
          id: authorId,
          name: authorName,
          bookCount: 0
        };
      }
      authorCounts[authorId].bookCount++;
    });

    // Get top 5 authors
    const topAuthors = Object.values(authorCounts)
      .sort((a, b) => b.bookCount - a.bookCount)
      .slice(0, 5);

    // Generate PDF
    const reportsDir = path.join(__dirname, '../../reports');
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    const reportDate = new Date().toISOString().split('T')[0];
    const sanitizedStoreName = store.name.replace(/[^a-z0-9]/gi, '-').toLowerCase();
    const fileName = `${sanitizedStoreName}-Report-${reportDate}.pdf`;
    const filePath = path.join(reportsDir, fileName);

    await generateStoreReport(store, formattedBooks, topAuthors, filePath);

    // Send PDF as download
    res.download(filePath, fileName, (err) => {
      if (err) {
        next(err);
      } else {
        // Optionally delete file after sending (or keep for caching)
        // fs.unlinkSync(filePath);
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  downloadReport
};

