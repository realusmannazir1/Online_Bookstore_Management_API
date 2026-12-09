require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');

const makeBook = (title, author, genre, price, date, description, coverTheme) => ({
  title, author, genre, price, publishedDate: new Date(date), description, coverTheme, inStock: true
});

// Original blurbs and original CSS illustrated-cover themes are created for this catalog.
// Harry Potter titles use the original UK publication titles.
const starterBooks = [
  makeBook('The Great Gatsby', 'F. Scott Fitzgerald', 'Fiction', 12.99, '1925-04-10', 'A mysterious millionaire, a summer of glittering parties, and the longing that gathers around an old romance.', 'green'),
  makeBook('Pride and Prejudice', 'Jane Austen', 'Fiction', 10.5, '1813-01-28', 'Elizabeth Bennet meets a proud stranger and learns how first impressions can hide a more complicated truth.', 'rose'),
  makeBook('The Hobbit', 'J. R. R. Tolkien', 'Fantasy', 14.25, '1937-09-21', 'A comfort-loving hobbit joins a company of dwarves on a dangerous journey to reclaim a mountain home and its treasure.', 'forest'),
  makeBook('To Kill a Mockingbird', 'Harper Lee', 'Fiction', 11.75, '1960-07-11', 'Through a child’s eyes, a small Southern town confronts questions of fairness, courage, and compassion.', 'amber'),
  makeBook('The Little Prince', 'Antoine de Saint-Exupéry', 'Children', 9.99, '1943-04-06', 'A young traveler visits strange worlds and discovers how friendship changes the way we see the stars.', 'moon'),
  makeBook('Leaves of Grass', 'Walt Whitman', 'Poetry', 13.5, '1855-07-04', 'An expansive collection celebrating the natural world, the self, and the many voices of everyday life.', 'sky'),
  makeBook('A Brief History of Time', 'Stephen Hawking', 'Non-fiction', 15.99, '1988-04-01', 'A welcoming tour of big questions about time, black holes, and the shape of the universe.', 'cosmos'),
  makeBook('The Alchemist', 'Paulo Coelho', 'Fantasy', 12.5, '1988-01-01', 'A young shepherd follows a recurring dream across the desert and learns to read the clues along his path.', 'desert'),

  makeBook('Harry Potter and the Philosopher’s Stone', 'J. K. Rowling', 'Fantasy', 16.99, '1997-06-26', 'On his eleventh birthday, Harry discovers a hidden world of magic, friendship, and a mystery tied to his past.', 'stone'),
  makeBook('Harry Potter and the Chamber of Secrets', 'J. K. Rowling', 'Fantasy', 16.99, '1998-07-02', 'A strange warning follows Harry back to school, where an old legend and a series of unsettling attacks demand answers.', 'serpent'),
  makeBook('Harry Potter and the Prisoner of Azkaban', 'J. K. Rowling', 'Fantasy', 17.5, '1999-07-08', 'A dangerous fugitive is said to be searching for Harry, while new revelations reshape what he knows about his family.', 'moon'),
  makeBook('Harry Potter and the Goblet of Fire', 'J. K. Rowling', 'Fantasy', 18.5, '2000-07-08', 'A celebrated school tournament brings unexpected danger, testing Harry’s courage as the wizarding world gathers.', 'goblet'),
  makeBook('Harry Potter and the Order of the Phoenix', 'J. K. Rowling', 'Fantasy', 18.99, '2003-06-21', 'With the truth widely doubted, Harry and his friends quietly prepare for a threat growing beyond the school walls.', 'phoenix'),
  makeBook('Harry Potter and the Half-Blood Prince', 'J. K. Rowling', 'Fantasy', 19.5, '2005-07-16', 'Clues from an old textbook lead Harry into a deeper study of the past as he and Dumbledore search for a way forward.', 'prince'),
  makeBook('Harry Potter and the Deathly Hallows', 'J. K. Rowling', 'Fantasy', 20.5, '2007-07-21', 'Away from school, Harry, Ron, and Hermione follow a trail of hidden objects toward a final confrontation.', 'hallows'),

  makeBook('The Fellowship of the Ring', 'J. R. R. Tolkien', 'Fantasy', 18.99, '1954-07-29', 'A quiet journey begins when a small heirloom is revealed to hold a power that could endanger every free people of Middle-earth.', 'ring'),
  makeBook('The Two Towers', 'J. R. R. Tolkien', 'Fantasy', 18.99, '1954-11-11', 'Separated companions face peril across Middle-earth as an ancient forest stirs and a great fortress braces for war.', 'towers'),
  makeBook('The Return of the King', 'J. R. R. Tolkien', 'Fantasy', 19.5, '1955-10-20', 'The last hopes of the West gather for a decisive struggle while two travelers press on toward the heart of danger.', 'crown'),
  makeBook('The Silmarillion', 'J. R. R. Tolkien', 'Fantasy', 19.99, '1977-09-15', 'A collection of myths tracing the making of the world, the rise of ancient kingdoms, and the cost of great ambition.', 'stars'),

  makeBook('The Lion, the Witch and the Wardrobe', 'C. S. Lewis', 'Fantasy', 11.99, '1950-10-16', 'Four children step through a wardrobe into a winter-bound kingdom where an old promise may bring spring again.', 'lion'),
  makeBook('Prince Caspian', 'C. S. Lewis', 'Fantasy', 11.99, '1951-10-15', 'Called back to a changed Narnia, the children help a young prince reclaim his place and restore a fading world.', 'caspian'),
  makeBook('The Voyage of the Dawn Treader', 'C. S. Lewis', 'Fantasy', 12.5, '1952-09-15', 'A sea voyage carries its crew beyond familiar maps, toward strange islands and the edge of the known world.', 'dawn'),
  makeBook('The Silver Chair', 'C. S. Lewis', 'Fantasy', 12.5, '1953-09-07', 'Two travelers follow a trail of clues through wild country in search of a missing prince.', 'silver'),
  makeBook('The Horse and His Boy', 'C. S. Lewis', 'Fantasy', 12.5, '1954-09-06', 'A runaway boy and a talking horse race across the desert toward Narnia, with danger close behind.', 'horse'),
  makeBook('The Magician’s Nephew', 'C. S. Lewis', 'Fantasy', 12.5, '1955-05-02', 'Two curious children witness the birth of a world after a pair of enchanted rings carries them beyond their own.', 'nephew'),
  makeBook('The Last Battle', 'C. S. Lewis', 'Fantasy', 12.5, '1956-09-04', 'As Narnia faces its final crisis, old friends return to help reveal what is true and what is only a convincing imitation.', 'lastbattle'),

  makeBook('Northern Lights', 'Philip Pullman', 'Fantasy', 16.5, '1995-07-09', 'Lyra follows a trail of missing children and mysterious dust toward the far North, accompanied by a shape-shifting companion.', 'aurora'),
  makeBook('The Subtle Knife', 'Philip Pullman', 'Fantasy', 16.5, '1997-07-22', 'Two young travelers meet in a city between worlds and discover a tool that can open paths no map can show.', 'knife'),
  makeBook('The Amber Spyglass', 'Philip Pullman', 'Fantasy', 17.5, '2000-10-10', 'Lyra and Will continue their journey across worlds as allies gather and the mysteries of Dust deepen.', 'amber'),
  makeBook('Mistborn: The Final Empire', 'Brandon Sanderson', 'Fantasy', 18.99, '2006-07-17', 'In a world ruled by ash and fear, a street survivor joins a daring crew with a plan to challenge an immortal ruler.', 'ash'),
  makeBook('The Well of Ascension', 'Brandon Sanderson', 'Fantasy', 19.5, '2007-08-21', 'After a revolution, a new leader must defend a fragile city and discover whether an old power can save it.', 'well'),
  makeBook('The Hero of Ages', 'Brandon Sanderson', 'Fantasy', 19.99, '2008-10-14', 'As the world’s balance begins to fail, a small group searches for the truth behind a prophecy and a spreading disaster.', 'hero'),
  makeBook('A Wizard of Earthsea', 'Ursula K. Le Guin', 'Fantasy', 15.5, '1968-11-01', 'A gifted young mage releases a shadow while learning his craft, then sets sail to understand and face what he has unleashed.', 'earthsea'),
  makeBook('The Tombs of Atuan', 'Ursula K. Le Guin', 'Fantasy', 15.5, '1970-01-01', 'A young priestess guards a maze beneath the earth until a stranger’s arrival changes what she believes about her life.', 'tombs'),
  makeBook('The Farthest Shore', 'Ursula K. Le Guin', 'Fantasy', 16.5, '1972-10-01', 'Ged and a young prince sail across the archipelago to find why magic and meaning are draining from the islands.', 'shore'),
  makeBook('A Game of Thrones', 'George R. R. Martin', 'Fantasy', 19.99, '1996-08-06', 'Rival houses maneuver for power across a harsh kingdom while an older danger gathers beyond its borders.', 'throne'),
  makeBook('The Name of the Wind', 'Patrick Rothfuss', 'Fantasy', 18.99, '2007-03-27', 'A gifted musician recounts the difficult road from childhood hardship to the halls of a famed school of magic.', 'wind'),
  makeBook('The Eye of the World', 'Robert Jordan', 'Fantasy', 18.99, '1990-01-15', 'A village celebration is interrupted by a mysterious visitor, sending a group of young friends into a vast and uncertain world.', 'wheel'),
  makeBook('The Last Unicorn', 'Peter S. Beagle', 'Fantasy', 14.99, '1968-01-01', 'A solitary unicorn leaves her enchanted wood to search for others of her kind and finds unexpected companions along the way.', 'unicorn'),

  makeBook('Man’s Search for Meaning', 'Viktor E. Frankl', 'Psychology', 14.99, '1946-01-01', 'A psychiatrist reflects on survival, purpose, and the human search for meaning in the hardest circumstances.', 'meaning'),
  makeBook('Thinking, Fast and Slow', 'Daniel Kahneman', 'Psychology', 18.99, '2011-10-25', 'A clear introduction to fast intuition and slower reasoning, and how both shape everyday judgments.', 'thinking'),
  makeBook('The Man Who Mistook His Wife for a Hat', 'Oliver Sacks', 'Psychology', 15.99, '1985-01-01', 'A neurologist shares carefully observed case stories that explore how perception, memory, and identity can change.', 'memory'),
  makeBook('Influence: The Psychology of Persuasion', 'Robert B. Cialdini', 'Psychology', 17.99, '1984-01-01', 'An accessible look at the social cues that affect decisions, and how to notice them in daily life.', 'influence'),
  makeBook('The Body Keeps the Score', 'Bessel van der Kolk', 'Psychology', 19.99, '2014-09-25', 'A clinician surveys how trauma can affect mind and body, alongside approaches used in recovery and care.', 'body'),
  makeBook('Emotional Intelligence', 'Daniel Goleman', 'Psychology', 16.99, '1995-10-01', 'An exploration of how recognizing and managing emotion can shape relationships, learning, and work.', 'emotion'),
  makeBook('Mindset: The New Psychology of Success', 'Carol S. Dweck', 'Psychology', 16.5, '2006-02-28', 'A researcher explains how beliefs about ability can influence how people approach learning, effort, and setbacks.', 'mindset'),
  makeBook('The Psychology of Money', 'Morgan Housel', 'Psychology', 15.99, '2020-09-08', 'Short stories about the emotions, habits, and personal histories that influence financial choices.', 'money'),
  makeBook('Maybe You Should Talk to Someone', 'Lori Gottlieb', 'Psychology', 17.5, '2019-04-02', 'A therapist writes about the work of change from both sides of the counseling room.', 'therapy'),
  makeBook('The Power of Habit', 'Charles Duhigg', 'Psychology', 16.99, '2012-02-28', 'A journalist examines how habits form and how small changes in routines can influence larger patterns.', 'habit'),
  makeBook('Atomic Habits', 'James Clear', 'Psychology', 17.99, '2018-10-16', 'A practical guide to building helpful routines through small, repeatable changes in everyday behavior.', 'atomic'),
  makeBook('Quiet: The Power of Introverts in a World That Can’t Stop Talking', 'Susan Cain', 'Psychology', 16.5, '2012-01-24', 'A portrait of introversion and the different ways quieter people contribute in a culture that prizes visibility.', 'quiet'),
  makeBook('Flow: The Psychology of Optimal Experience', 'Mihaly Csikszentmihalyi', 'Psychology', 17.5, '1990-01-01', 'A psychologist explores the absorbed state people describe when a meaningful challenge fully engages their attention.', 'flow')
];

async function seed() {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is missing from .env');
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });

  const operations = starterBooks.map((book) => ({
    updateOne: {
      filter: { title: book.title, author: book.author },
      update: {
        $setOnInsert: {
          title: book.title,
          author: book.author,
          genre: book.genre,
          price: book.price,
          publishedDate: book.publishedDate,
          inStock: book.inStock
        },
        $set: { genre: book.genre, description: book.description, coverTheme: book.coverTheme }
      },
      upsert: true
    }
  }));

  const result = await Book.bulkWrite(operations);
  console.log(`Catalog ready: ${result.upsertedCount} books added, ${result.modifiedCount} books given original descriptions and cover themes.`);
}

seed()
  .catch((error) => {
    console.error('Could not seed books:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
