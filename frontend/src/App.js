import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [songs, setSongs] = useState([]);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [link, setLink] = useState("");

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editArtist, setEditArtist] = useState("");
  const [editLink, setEditLink] = useState("");

  // Fetch songs from backend
  const loadSongs = () => {
    fetch("http://localhost:5000/songs")
      .then((res) => res.json())
      .then((data) => setSongs(data))
      .catch((err) => console.error("Fetch songs error:", err));
  };

  useEffect(() => {
    loadSongs();
  }, []);

  // Add a new song
  const addSong = async () => {
    if (!title || !artist) return alert("Please fill Title and Artist");
    try {
      await fetch("http://localhost:5000/add-song", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, artist, link }),
      });
      setTitle("");
      setArtist("");
      setLink("");
      loadSongs();
    } catch (err) {
      console.error("Add song error:", err);
      alert("Failed to add song");
    }
  };

  // Delete a song
  const deleteSong = async (id) => {
    if (!window.confirm("Delete this song?")) return;
    try {
      await fetch(`http://localhost:5000/songs/${id}`, { method: "DELETE" });
      setSongs((s) => s.filter((x) => x._id !== id));
    } catch (err) {
      console.error("Delete error:", err);
      alert("Delete failed");
    }
  };

  // Start editing
  const startEdit = (song) => {
    setEditingId(song._id);
    setEditTitle(song.title || "");
    setEditArtist(song.artist || "");
    setEditLink(song.link || "");
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditArtist("");
    setEditLink("");
  };

  // Save edited song
  const saveEdit = async (id) => {
    if (!editTitle || !editArtist) return alert("Fill title & artist");
    try {
      const res = await fetch(`http://localhost:5000/songs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle, artist: editArtist, link: editLink }),
      });
      if (!res.ok) throw new Error("Update failed");
      const updated = await res.json();
      setSongs((prev) => prev.map((s) => (s._id === id ? updated : s)));
      cancelEdit();
    } catch (err) {
      console.error("Update error:", err);
      alert("Update failed");
    }
  };

  return (
    <div className="app-container">
      <h1>🎵 Music Playlist Manager</h1>

      <div className="input-group">
        <input
          placeholder="🎶 Song Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          placeholder="🎤 Artist Name"
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
        />
        <input
          placeholder="🔗 YouTube Link (optional)"
          value={link}
          onChange={(e) => setLink(e.target.value)}
        />
        <button className="add-btn" onClick={addSong}>
          ➕ Add Song
        </button>
      </div>

      <ul className="song-list">
        {songs.length === 0 ? (
          <p className="empty-text">No songs added yet 🎧</p>
        ) : (
          songs.map((song) => (
            <li key={song._id} className="song-item">
              {editingId === song._id ? (
                // EDIT MODE
                <div style={{ width: "100%" }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                    <input
                      value={editArtist}
                      onChange={(e) => setEditArtist(e.target.value)}
                    />
                    <input
                      value={editLink}
                      onChange={(e) => setEditLink(e.target.value)}
                    />
                    <button onClick={() => saveEdit(song._id)}>Save</button>
                    <button onClick={cancelEdit}>Cancel</button>
                  </div>
                </div>
              ) : (
                // VIEW MODE
                <>
                  <div>
                    <strong>{song.title}</strong> — {song.artist}
                  </div>
                  <div>
                    {song.link ? (
                      <a href={song.link} target="_blank" rel="noreferrer">
                        ▶️ Listen
                      </a>
                    ) : null}
                    <button
                      className="delete-btn"
                      onClick={() => deleteSong(song._id)}
                    >
                      ❌
                    </button>
                    <button
                      className="edit-btn"
                      onClick={() => startEdit(song)}
                      style={{ marginLeft: 8 }}
                    >
                      ✏️ Edit
                    </button>
                  </div>
                </>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export default App;
