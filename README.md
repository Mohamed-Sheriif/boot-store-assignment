# Book Store Backend API

A Node.js/Express backend API for a digital bookstore with CSV inventory upload and PDF report generation capabilities.

## Features

- **CSV Inventory Upload**: Upload and parse CSV files to upsert store, book, and author data
- **PDF Report Generation**: Generate PDF reports with top 5 priciest books and top 5 prolific authors
- **PostgreSQL Database**: Uses Sequelize ORM with PostgreSQL
- **Docker Support**: Fully containerized with Docker and Docker Compose

## Tech Stack

- **Node.js** - Runtime environment
- **Express** - Web framework
- **Sequelize** - ORM for PostgreSQL
- **PostgreSQL** - Database
- **Multer** - File upload handling
- **csv-parse** - CSV parsing
- **PDFKit** - PDF generation
- **Docker** - Containerization

## Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ (for local development without Docker)

## Quick Start with Docker Compose

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd book-store
   ```

2. **Start the services**
   ```bash
   docker-compose up --build
   ```

   This will:
   - Start PostgreSQL database
   - Build and start the backend API
   - Run database migrations automatically

3. **Access the API**
   - API will be available at `http://localhost:3000`
   - Health check: `http://localhost:3000/health`

## Local Development Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your database credentials.

3. **Start PostgreSQL** (if not using Docker)
   ```bash
   docker run --name bookstore-postgres \
     -e POSTGRES_DB=bookstore \
     -e POSTGRES_USER=postgres \
     -e POSTGRES_PASSWORD=postgres \
     -p 5432:5432 \
     -d postgres:15-alpine
   ```

4. **Run migrations**
   ```bash
   npm run migrate
   ```

5. **Start the server**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

## API Endpoints

### Health Check

**GET** `/health`

Check if the API is running.

**Response:**
```json
{
  "status": "ok",
  "message": "Book Store API is running"
}
```

### Upload Inventory CSV

**POST** `/api/inventory/upload`

Upload a CSV file to ingest inventory data.

**Request:**
- Content-Type: `multipart/form-data`
- Field name: `csv`
- File: CSV file (max 10MB)

**CSV Format:**
```csv
store_name,store_address,book_name,pages,author_name,price,logo
Bookstore Central,123 Main St,The Great Gatsby,180,F. Scott Fitzgerald,29.99,https://example.com/logo.png
Bookstore Central,123 Main St,1984,328,George Orwell,24.99,
```

**CSV Columns:**
- `store_name` (required) - Name of the store
- `store_address` (required) - Address of the store
- `book_name` (required) - Name of the book
- `pages` (required) - Number of pages (integer)
- `author_name` (required) - Name of the author
- `price` (required) - Price of the book (decimal)
- `logo` (optional) - Store logo (URL or base64 encoded image)

**Behavior:**
- If store doesn't exist, it will be created
- If author doesn't exist, it will be created
- If book doesn't exist, it will be created
- If store already stocks the book, the number of copies will be incremented
- If store doesn't stock the book, a new StoreBook record will be created with 1 copy

**Response:**
```json
{
  "message": "Inventory upload completed",
  "processed": 10,
  "errors": 0
}
```

**Error Response:**
```json
{
  "message": "Inventory upload completed",
  "processed": 8,
  "errors": 2,
  "errorDetails": [
    {
      "row": 3,
      "error": "Missing required fields: price"
    },
    {
      "row": 5,
      "error": "Invalid pages value: abc"
    }
  ]
}
```

### Download Store Report

**GET** `/api/store/:id/download-report`

Generate and download a PDF report for a specific store.

**Parameters:**
- `id` (path parameter) - Store ID

**Response:**
- Content-Type: `application/pdf`
- File download with name: `[Store Name]-Report-YYYY-MM-DD.pdf`

**Report Contents:**
- Store logo (if available) and name
- Store address
- Report date
- **Top 5 Priciest Books**: Books with highest prices in the store
  - Book name
  - Author name
  - Price
  - Pages
  - Available copies
- **Top 5 Prolific Authors**: Authors with the most available books in the store
  - Author name
  - Number of available books

**Error Response:**
```json
{
  "error": "Store not found"
}
```

## Database Schema

### Stores
- `id` (INTEGER, PRIMARY KEY)
- `name` (STRING, UNIQUE)
- `address` (STRING)
- `logo` (TEXT, nullable)
- `createdAt` (DATE)
- `updatedAt` (DATE)

### Authors
- `id` (INTEGER, PRIMARY KEY)
- `name` (STRING, UNIQUE)
- `createdAt` (DATE)
- `updatedAt` (DATE)

### Books
- `id` (INTEGER, PRIMARY KEY)
- `name` (STRING)
- `pages` (INTEGER)
- `author_id` (INTEGER, FOREIGN KEY → authors.id)
- `createdAt` (DATE)
- `updatedAt` (DATE)
- Unique constraint on (`name`, `author_id`)

### StoreBooks (Many-to-Many)
- `id` (INTEGER, PRIMARY KEY)
- `store_id` (INTEGER, FOREIGN KEY → stores.id)
- `book_id` (INTEGER, FOREIGN KEY → books.id)
- `price` (DECIMAL(10, 2))
- `copies` (INTEGER, default: 0)
- `sold_out` (BOOLEAN, default: false)
- `createdAt` (DATE)
- `updatedAt` (DATE)
- Unique constraint on (`store_id`, `book_id`)

## Project Structure

```
book-store/
├── src/
│   ├── models/              # Sequelize models
│   │   ├── index.js
│   │   ├── Store.js
│   │   ├── Author.js
│   │   ├── Book.js
│   │   └── StoreBook.js
│   ├── controllers/         # Request handlers
│   │   ├── inventoryController.js
│   │   └── reportController.js
│   ├── services/            # Business logic
│   │   ├── csvParser.js
│   │   └── pdfGenerator.js
│   ├── routes/              # API routes
│   │   ├── index.js
│   │   ├── inventory.js
│   │   └── store.js
│   ├── middleware/          # Express middleware
│   │   └── errorHandler.js
│   ├── config/              # Configuration
│   │   └── database.js
│   ├── migrations/          # Database migrations
│   └── app.js               # Application entry point
├── uploads/                 # Temporary CSV storage
├── reports/                 # Generated PDF reports
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── package.json
```

## Environment Variables

Create a `.env` file in the root directory:

```env
# Database Configuration
DB_HOST=postgres
DB_PORT=5432
DB_NAME=bookstore
DB_USER=postgres
DB_PASSWORD=postgres

# Application Configuration
NODE_ENV=development
PORT=3000
```

## Docker Commands

**Start services:**
```bash
docker-compose up
```

**Start in detached mode:**
```bash
docker-compose up -d
```

**Rebuild and start:**
```bash
docker-compose up --build
```

**Stop services:**
```bash
docker-compose down
```

**Stop and remove volumes:**
```bash
docker-compose down -v
```

**View logs:**
```bash
docker-compose logs -f backend
docker-compose logs -f postgres
```

## Testing the API

### Using cURL

**Health Check:**
```bash
curl http://localhost:3000/health
```

**Upload CSV:**
```bash
curl -X POST \
  http://localhost:3000/api/inventory/upload \
  -F "csv=@inventory.csv"
```

**Download Report:**
```bash
curl -X GET \
  http://localhost:3000/api/store/1/download-report \
  -o report.pdf
```

### Using Postman

1. **Upload CSV:**
   - Method: POST
   - URL: `http://localhost:3000/api/inventory/upload`
   - Body: form-data
   - Key: `csv` (type: File)
   - Value: Select your CSV file

2. **Download Report:**
   - Method: GET
   - URL: `http://localhost:3000/api/store/1/download-report`
   - Send and save response

## Error Handling

The API includes comprehensive error handling for:
- Invalid CSV format
- Missing required fields
- Invalid data types
- Database errors
- File upload errors
- Store not found errors

All errors return appropriate HTTP status codes and error messages.

## Notes

- CSV files are automatically deleted after processing
- PDF reports are saved in the `reports/` directory
- Store logos can be provided as URLs or base64 encoded images
- The system automatically handles duplicate stores, authors, and books
- When a store already stocks a book, the copy count is incremented

## License

ISC

