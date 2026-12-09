require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');

const starterBooks = [
  {
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    genre: 'Fiction',
    price: 12.99,
    publishedDate: new Date('1925-04-10'),
    inStock: true
  },
  {
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    genre: 'Fiction',
    price: 10.5,
    publishedDate: new Date('1813-01-28'),
    inStock: true
  },
  {
    title: 'The Hobbit',
    author: 'J. R. R. Tolkien',
    genre: 'Fantasy',
    price: 14.25,
    publishedDate: new Date('1937-09-21'),
    inStock: true
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    genre: 'Fiction',
    price: 11.75,
    publishedDate: new Date('1960-07-11'),
    inStock: true
  },
  {
    title: 'The Little Prince',
    author: 'Antoine de Saint-Exupéry',
    genre: 'Children',
    price: 9.99,
    publishedDate: new Date('1943-04-06'),
    inStock: true
  },
  {
    title: 'Leaves of Grass',
    author: 'Walt Whitman',
    genre: 'Poetry',
    price: 13.5,
    publishedDate: new Date('1855-07-04'),
    inStock: true
  },
  {
    title: 'A Brief History of Time',
    author: 'Stephen Hawking',
    genre: 'Non-fiction',
    price: 15.99,
    publishedDate: new Date('1988-04-01'),
    inStock: true
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    genre: 'Fiction',
    price: 12.5,
    publishedDate: new Date('1988-01-01'),
    inStock: true
  }
];

async function seed() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing from .env');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });

  const operations = starterBooks.map((book) => ({
    updateOne: {
      filter: { title: book.title, author: book.author },
      update: { $setOnInsert: book },
      upsert: true
    }
  }));

  const result = await Book.bulkWrite(operations);
  console.log(`Seed complete: ${result.upsertedCount} added, ${operations.length - result.upsertedCount} already existed.`);
}

seed()
  .catch((error) => {
    console.error('Could not seed books:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
