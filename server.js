import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoClient } from 'mongodb';
import dotenv from "dotenv"
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Use environment variable so you don't have to manually swap local vs. Docker URLs
const mongoUrl = process.env.MONGO_URL || "mongodb://admin:password@localhost:27017";
const databaseName = "my-db";

let db;

try {
  const client = new MongoClient(mongoUrl);
  await client.connect();
  db = client.db(databaseName);
  console.log("Connected to MongoDB");
} catch (err) {
  console.error("MongoDB connection failed:", err);
  process.exit(1);
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.get('/profile-picture', (req, res) => {
  // Non-blocking and automatically sets the right Content-Type header
  res.sendFile(path.join(__dirname, "images/profile-1.jpg"));
});

app.post('/update-profile', async (req, res) => {
  try {
    // Only extract expected fields to prevent overwriting userid or injecting operators
    const { name, email, interests } = req.body;
    const updatedUser = { name, email, interests, userid: 1 };

    await db.collection("users").updateOne(
      { userid: 1 },
      { $set: updatedUser },
      { upsert: true }
    );

    // Send response ONLY after the DB write succeeds
    res.status(200).json(updatedUser);
  } catch (err) {
    console.error("Failed to update profile:", err);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

app.get('/get-profile', async (req, res) => {
  try {
    const result = await db.collection("users").findOne({ userid: 1 });
    res.status(200).json(result || {});
  } catch (err) {
    console.error("Failed to fetch profile:", err);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

app.listen(3000, () => {
  console.log("App listening on port 3000!");
});
