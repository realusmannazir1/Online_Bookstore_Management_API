# Paper & Pine — Online Bookstore

A small, responsive bookstore website backed by a RESTful API built with Node.js, Express, and MongoDB. Browse and search books, filter by genre, and add, edit, or remove books from the collection.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**  
   Edit `.env` and replace with your MongoDB Atlas URI:
   ```
   PORT=3000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/bookstore
   ```

3. **Run the server**
   ```bash
   npm run dev     # development (nodemon)
   npm start       # production
   ```

4. **Add the starter books** (run once from a network allowed by MongoDB Atlas)
   ```bash
   npm run seed
   ```
   This inserts eight sample books and skips any matching title/author pairs already in the database.

5. **Open the website**
   Visit [http://localhost:3000](http://localhost:3000) after the server connects to MongoDB. The storefront reads and updates its collection through the API.

The website and API are served by the same Express app. The API endpoints remain available at `/api/books`.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/books` | Get all books |
| GET | `/api/books/:id` | Get a book by ID |
| POST | `/api/books` | Add a new book |
| PUT | `/api/books/:id` | Update a book by ID |
| DELETE | `/api/books/:id` | Delete a book by ID |

---

## Search & Pagination

```
GET /api/books?author=tolkien&genre=fantasy&page=1&limit=5
```

| Query Param | Description |
|-------------|-------------|
| `author` | Filter by author name (partial match) |
| `genre` | Filter by genre (partial match) |
| `page` | Page number (default: 1) |
| `limit` | Results per page (default: 10) |

---

## Book Schema

| Field | Type | Required | Default |
|-------|------|----------|---------|
| title | String | Yes | - |
| author | String | Yes | - |
| genre | String | No | - |
| price | Number | Yes | - |
| publishedDate | Date | No | - |
| inStock | Boolean | No | true |

---

## Example Requests

**Add a book (POST /api/books)**
```json
{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "genre": "Fiction",
  "price": 12.99,
  "publishedDate": "1925-04-10",
  "inStock": true
}
```

**Response (201)**
```json
{
  "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "genre": "Fiction",
  "price": 12.99,
  "publishedDate": "1925-04-10T00:00:00.000Z",
  "inStock": true,
  "createdAt": "2024-01-01T10:00:00.000Z",
  "updatedAt": "2024-01-01T10:00:00.000Z"
}
```

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 404 | Not Found |
| 500 | Internal Server Error |

---

## Project Structure

```
├── server.js
├── package.json
├── .env
├── .gitignore
├── models/
│   └── Book.js
├── routes/
│   └── books.js
└── middleware/
    ├── logger.js
    └── errorHandler.js
```
