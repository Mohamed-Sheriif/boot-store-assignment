const { parse } = require('csv-parse');
const fs = require('fs');

const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const records = [];
    const parser = parse({
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    parser.on('readable', function() {
      let record;
      while ((record = parser.read()) !== null) {
        records.push(record);
      }
    });

    parser.on('error', function(err) {
      reject(err);
    });

    parser.on('end', function() {
      resolve(records);
    });

    fs.createReadStream(filePath).pipe(parser);
  });
};

const validateCSVRow = (row) => {
  const requiredFields = ['store_name', 'store_address', 'book_name', 'pages', 'author_name', 'price'];
  const missingFields = requiredFields.filter(field => !row[field] || row[field].trim() === '');
  
  if (missingFields.length > 0) {
    throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
  }

  const pages = parseInt(row.pages);
  if (isNaN(pages) || pages <= 0) {
    throw new Error(`Invalid pages value: ${row.pages}`);
  }

  const price = parseFloat(row.price);
  if (isNaN(price) || price < 0) {
    throw new Error(`Invalid price value: ${row.price}`);
  }

  return {
    store_name: row.store_name.trim(),
    store_address: row.store_address.trim(),
    book_name: row.book_name.trim(),
    pages: pages,
    author_name: row.author_name.trim(),
    price: price,
    logo: row.logo ? row.logo.trim() : null
  };
};

module.exports = {
  parseCSV,
  validateCSVRow
};

