module.exports = (sequelize, DataTypes) => {
  const StoreBook = sequelize.define('StoreBook', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    store_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'stores',
        key: 'id'
      }
    },
    book_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'books',
        key: 'id'
      }
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    copies: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    sold_out: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    }
  }, {
    tableName: 'store_books',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['store_id', 'book_id']
      }
    ]
  });

  return StoreBook;
};

