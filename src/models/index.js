const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'bookstore',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false
  }
);

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import models
db.Store = require('./Store')(sequelize, Sequelize);
db.Author = require('./Author')(sequelize, Sequelize);
db.Book = require('./Book')(sequelize, Sequelize);
db.StoreBook = require('./StoreBook')(sequelize, Sequelize);

// Define associations
db.Book.belongsTo(db.Author, { foreignKey: 'author_id', as: 'author' });
db.Author.hasMany(db.Book, { foreignKey: 'author_id', as: 'books' });

db.StoreBook.belongsTo(db.Store, { foreignKey: 'store_id', as: 'store' });
db.StoreBook.belongsTo(db.Book, { foreignKey: 'book_id', as: 'book' });
db.Store.hasMany(db.StoreBook, { foreignKey: 'store_id', as: 'storeBooks' });
db.Book.hasMany(db.StoreBook, { foreignKey: 'book_id', as: 'storeBooks' });

module.exports = db;

