FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application code
COPY . .

# Create necessary directories
RUN mkdir -p uploads reports

# Expose port
EXPOSE 3000

# Run migrations and start server
CMD ["sh", "-c", "node wait-for-db.js && npm run migrate && npm start"]

