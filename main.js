// main.js

// Import required modules
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const bodyParser = require('body-parser');
const path = require('path');

// Create Express app
const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// MongoDB configuration
const MONGO_URI = 'mongodb://localhost:27017';
const DATABASE_NAME = 'SNIST';
let db;

// Async function to start the server after connecting to MongoDB
async function startServer() {
  try {
    const client = await MongoClient.connect(MONGO_URI);
    console.log('Connected to MongoDB');
    db = client.db(DATABASE_NAME);

    // --- Routes ---

    // Home - list all items
    app.get('/', async (req, res) => {
      try {
        const items = await db.collection('items').find().toArray();
        res.render('index', { items });
      } catch (error) {
        res.status(500).send('Error fetching items');
      }
    });

    // Create form
    app.get('/create', (req, res) => {
      res.render('create');
    });

    // Create item
    app.post('/create', async (req, res) => {
      try {
        await db.collection('items').insertOne({ 
          name: req.body.name, 
          description: req.body.description 
        });
        res.redirect('/');
      } catch (error) {
        res.status(500).send('Error creating item');
      }
    });

    // Edit form
    app.get('/edit/:id', async (req, res) => {
      try {
        const item = await db.collection('items').findOne({ _id: new ObjectId(req.params.id) });
        res.render('edit', { item });
      } catch (error) {
        res.status(500).send('Error fetching item');
      }
    });

    // Update item
    app.post('/edit/:id', async (req, res) => {
      try {
        await db.collection('items').updateOne(
          { _id: new ObjectId(req.params.id) },
          { $set: { name: req.body.name, description: req.body.description } }
        );
        res.redirect('/');
      } catch (error) {
        res.status(500).send('Error updating item');
      }
    });

    // Delete item
    app.post('/delete/:id', async (req, res) => {
      try {
        await db.collection('items').deleteOne({ _id: new ObjectId(req.params.id) });
        res.redirect('/');
      } catch (error) {
        res.status(500).send('Error deleting item');
      }
    });

    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
}

// Call the async function
startServer();