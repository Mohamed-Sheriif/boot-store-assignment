const { Sequelize } = require('sequelize');
require('dotenv').config();

const maxRetries = 30;
const retryDelay = 2000; // 2 seconds

const waitForDatabase = async () => {
  const sequelize = new Sequelize(
    process.env.DB_NAME || 'bookstore',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'postgres',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: false,
      retry: {
        max: maxRetries,
        match: [
          /ConnectionError/,
          /SequelizeConnectionError/,
          /SequelizeConnectionRefusedError/,
          /SequelizeHostNotFoundError/,
          /SequelizeHostNotReachableError/,
          /SequelizeInvalidConnectionError/,
          /SequelizeConnectionTimedOutError/
        ]
      }
    }
  );

  for (let i = 0; i < maxRetries; i++) {
    try {
      await sequelize.authenticate();
      console.log('Database connection established successfully.');
      await sequelize.close();
      return true;
    } catch (error) {
      if (i < maxRetries - 1) {
        console.log(`Waiting for database... (${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      } else {
        console.error('Failed to connect to database after maximum retries:', error);
        throw error;
      }
    }
  }
};

waitForDatabase()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });

