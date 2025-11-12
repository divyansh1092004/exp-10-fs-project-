const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/musicDB", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.error("MongoDB Connection Error ❌", err));

// ✅ Create a Mongoose Schema
const songSchema = new mongoose.Schema({
  title: String,
  artist: String,
  link: String,
});

const Song = mongoose.model("Song", songSchema);

// ✅ Get all songs
app.get("/songs", async (req, res) => {
  try {
    const songs = await Song.find();
    res.json(songs);
  } catch (err) {
    res.status(500).json({ error: "Error fetching songs" });
  }
});

// ✅ Add new song
app.post("/add-song", async (req, res) => {
  try {
    const { title, artist, link } = req.body;
    if (!title || !artist || !link) {
      return res.status(400).json({ message: "All fields required!" });
    }
    const newSong = new Song({ title, artist, link });
    await newSong.save();
    res.status(201).json({ message: "Song added successfully!" });
  } catch (err) {
    console.error("❌ Error adding song:", err);
    res.status(500).json({ message: "Error adding song" });
  }
});

// ✅ Update a song (edit)
app.put("/songs/:id", async (req, res) => {
  try {
    const { title, artist, link } = req.body;
    const updated = await Song.findByIdAndUpdate(
      req.params.id,
      { title, artist, link },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: "Song not found" });
    res.json(updated);
  } catch (err) {
    console.error("Error updating song:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Delete song
app.delete("/songs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Song.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Song not found" });
    res.status(200).json({ message: "Song deleted successfully!" });
  } catch (error) {
    console.error("❌ Delete error:", error);
    res.status(500).json({ message: "Error deleting song" });
  }
});

// ✅ Start server
app.listen(5000, () =>
  console.log("✅ Server running on http://localhost:5000")
);
