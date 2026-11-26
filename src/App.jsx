
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";


function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [page, setPage] = useState("login");
  const [notes, setNotes] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function request(endpoint, method = "GET", body = null) {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.detail || "Something went wrong");
    }

    return data;
  }

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      await request("/auth/register", "POST", {
        first_name: firstName,
        last_name: lastName,
        email,
        password,
      });

      setMessage("Registration successful! Please login.");
      setPage("login");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const data = await request("/auth/login", "POST", {
        email,
        password,
      });

      localStorage.setItem("token", data.access_token);
      setToken(data.access_token);
      setPage("dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadNotes() {
    try {
      const data = await request("/notes");
      setNotes(Array.isArray(data) ? data : data.notes || []);
    } catch (error) {
      setMessage(error.message);
    }
  }

  useEffect(() => {
    if (token) {
      setPage("dashboard");
      loadNotes();
    }
  }, [token]);

  async function saveNote(e) {
    e.preventDefault();
    setMessage("");

    try {
      const noteData = {
        title: title.trim(),
        content: content.trim(),
      };

      if (!noteData.title || !noteData.content) {
        setMessage("Please enter title and content.");
        return;
      }

      if (editingId) {
        await request(`/notes/${editingId}`, "PATCH", noteData);
        setMessage("Note updated successfully!");
      } else {
        await request("/notes", "POST", noteData);
        setMessage("Note created successfully!");
      }

      setTitle("");
      setContent("");
      setEditingId(null);
      await loadNotes();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function editNote(note) {
    setEditingId(note.id);
    setTitle(note.title || "");
    setContent(note.content || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteNote(id) {
    if (!window.confirm("Are you sure you want to delete this note?")) return;

    try {
      await request(`/notes/${id}`, "DELETE");
      setMessage("Note deleted successfully!");
      await loadNotes();
    } catch (error) {
      setMessage(error.message);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setToken("");
    setNotes([]);
    setPage("login");
  }

  const filteredNotes = notes.filter((note) =>
    `${note.title || ""} ${note.content || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (!token || page !== "dashboard") {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand-icon">📝</div>
          <h1>Notes App</h1>
          <p className="subtitle">Save • Organize • Grow</p>

          <h2>{page === "register" ? "Create Account" : "Welcome Back!"}</h2>
          <p className="muted">
            {page === "register"
              ? "Create an account and start writing."
              : "Login to access your notes."}
          </p>

          <form onSubmit={page === "register" ? handleRegister : handleLogin}>
            {page === "register" && (
              <>
                <input
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
                <input
                  placeholder="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </>
            )}

            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button className="primary-btn" disabled={loading}>
              {loading
                ? "Please wait..."
                : page === "register"
                ? "Create Account"
                : "Login"}
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <p className="switch-text">
            {page === "register"
              ? "Already have an account?"
              : "Don't have an account?"}
            <button
              className="link-btn"
              onClick={() => {
                setMessage("");
                setPage(page === "register" ? "login" : "register");
              }}
            >
              {page === "register" ? "Login" : "Register"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2>📝 Notes App</h2>
        <p>Save • Organize • Grow</p>

        <nav>
          <button className="active">🏠 Dashboard</button>
          <button onClick={loadNotes}>📒 My Notes</button>
          <button onClick={logout}>🚪 Logout</button>
        </nav>

        <div className="sidebar-bottom">
          <span>💜</span>
          <p>Your thoughts, your space.</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <input
            className="search-input"
            placeholder="Search your notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="logout-btn" onClick={logout}>
            Logout
          </button>
        </header>

        <section className="welcome">
          <div>
            <h1>Welcome Back! 👋</h1>
            <p>Keep your thoughts organized and never forget important things.</p>
          </div>
          <div className="welcome-icon">📓</div>
        </section>

        {message && <p className="message">{message}</p>}

        <section className="editor-card">
          <h2>{editingId ? "Edit Note" : "Create New Note"}</h2>

          <form onSubmit={saveNote}>
            <input
              placeholder="Note Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Write your thoughts here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows="4"
              required
            />

            <div className="editor-actions">
              <button className="primary-btn">
                {editingId ? "Update Note" : "+ Add Note"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => {
                    setEditingId(null);
                    setTitle("");
                    setContent("");
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="notes-section">
          <div className="section-heading">
            <h2>Your Notes ({filteredNotes.length})</h2>
            <span>✨ Stay organized</span>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="empty-state">
              <span>📭</span>
              <h3>No notes found</h3>
              <p>Create your first note to get started.</p>
            </div>
          ) : (
            <div className="notes-grid">
              {filteredNotes.map((note) => (
                <article className="note-card" key={note.id}>
                  <div className="note-top">
                    <span className="note-tag">📝 Personal</span>
                    <span className="note-date">
                      {note.created_at
                        ? new Date(note.created_at).toLocaleDateString()
                        : "My Note"}
                    </span>
                  </div>

                  <h3>{note.title}</h3>
                  <p>{note.content}</p>

                  <div className="note-actions">
                    <button onClick={() => editNote(note)}>✏️ Edit</button>
                    <button
                      className="delete-btn"
                      onClick={() => deleteNote(note.id)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
