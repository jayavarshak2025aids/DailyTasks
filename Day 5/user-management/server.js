require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const User = require("./models/User");
const authenticateUser = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 3000;
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/"
};

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Escape user-provided text before placing it in the HTML page.
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });
}

// The forms and their small client-side handlers live here to avoid extra page files.
app.get("/", (req, res) => {
  res.type("html").send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>User Management</title>
  <style>
    body { font: 16px Arial, sans-serif; max-width: 760px; margin: 40px auto; padding: 0 16px; color: #222; }
    main { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 24px; }
    section { border: 1px solid #ddd; border-radius: 8px; padding: 20px; }
    label { display: block; margin: 12px 0 4px; }
    input, select, button { box-sizing: border-box; width: 100%; padding: 10px; }
    button { margin-top: 16px; cursor: pointer; }
    .message { min-height: 20px; }
  </style>
</head>
<body>
  <h1>User Management</h1>
  <main>
    <section>
      <h2>Register</h2>
      <form data-endpoint="/api/register">
        <label for="register-name">Name</label>
        <input id="register-name" name="name" required>
        <label for="register-age">Age</label>
        <input id="register-age" name="age" type="number" min="1" required>
        <label for="register-email">Email</label>
        <input id="register-email" name="email" type="email" required>
        <label for="register-password">Password</label>
        <input id="register-password" name="password" type="password" minlength="8" required>
        <label for="register-role">Role</label>
        <select id="register-role" name="role">
          <option value="User">User</option>
          <option value="Admin">Admin</option>
        </select>
        <button type="submit">Create account</button>
      </form>
      <p class="message" aria-live="polite"></p>
    </section>
    <section>
      <h2>Log in</h2>
      <form data-endpoint="/api/login">
        <label for="login-email">Email</label>
        <input id="login-email" name="email" type="email" required>
        <label for="login-password">Password</label>
        <input id="login-password" name="password" type="password" required>
        <button type="submit">Log in</button>
      </form>
      <p class="message" aria-live="polite"></p>
    </section>
  </main>
  <script>
    document.querySelectorAll("form[data-endpoint]").forEach((form) => {
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const message = form.parentElement.querySelector(".message");
        const values = Object.fromEntries(new FormData(form).entries());

        try {
          const response = await fetch(form.dataset.endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values)
          });
          const result = await response.json();
          message.textContent = result.message;

          if (response.ok && form.dataset.endpoint === "/api/login") {
            window.location.assign("/home");
          }
        } catch (error) {
          message.textContent = "Could not reach the server. Please try again.";
        }
      });
    });
  </script>
</body>
</html>`);
});

// Step 1-3: accept registration details, hash the password, then save the user.
app.post("/api/register", async (req, res, next) => {
  try {
    const { name, age, email, password, role } = req.body;

    if (!name || !age || !email || !password || !["Admin", "User"].includes(role)) {
      return res.status(400).json({ message: "Please provide all fields and choose a valid role." });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "Password must be at least 8 characters long." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "An account with that email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      age: Number(age),
      email: normalizedEmail,
      password: hashedPassword,
      role
    });

    res.status(201).json({ message: `Account created for ${user.name}. You can now log in.` });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with that email already exists." });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "Please provide valid registration details." });
    }

    next(error);
  }
});

// Step 4-7: find the account, compare its password, sign a JWT, and set an HttpOnly cookie.
app.post("/api/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.cookie("token", token, { ...COOKIE_OPTIONS, maxAge: 60 * 60 * 1000 });
    res.json({ message: "Login successful." });
  } catch (error) {
    next(error);
  }
});

// Step 8-9: only an authenticated user can view the protected home page.
app.get("/home", authenticateUser, (req, res) => {
  const adminLink = req.user.role === "Admin"
    ? '<p><a href="/admin">Open the Admin user list</a></p>'
    : "";

  res.type("html").send(`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Home</title></head>
<body style="font: 16px Arial, sans-serif; max-width: 700px; margin: 40px auto; padding: 0 16px">
  <h1>Welcome, ${escapeHtml(req.user.name)}!</h1>
  <p>You are logged in as <strong>${escapeHtml(req.user.role)}</strong>.</p>
  ${adminLink}
  <button id="logout" type="button">Log out</button>
  <script>
    document.getElementById("logout").addEventListener("click", async () => {
      const response = await fetch("/api/logout", { method: "POST" });
      if (response.ok) window.location.assign("/");
    });
  </script>
</body>
</html>`);
});

// Step 10: only an authenticated Admin can view the list of registered users.
app.get("/admin", authenticateUser, async (req, res, next) => {
  if (req.user.role !== "Admin") {
    return res.status(403).type("html").send("<h1>Access denied</h1><p>Admin role required.</p><a href='/home'>Back home</a>");
  }

  try {
    const users = await User.find().select("name age email role").sort({ name: 1 }).lean();
    const rows = users.map((user) => `
      <tr>
        <td>${escapeHtml(user.name)}</td>
        <td>${escapeHtml(user.age)}</td>
        <td>${escapeHtml(user.email)}</td>
        <td>${escapeHtml(user.role)}</td>
      </tr>`).join("");

    res.type("html").send(`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Admin</title></head>
<body style="font: 16px Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 16px">
  <h1>Registered users</h1>
  <table border="1" cellpadding="8" cellspacing="0">
    <thead><tr><th>Name</th><th>Age</th><th>Email</th><th>Role</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p><a href="/home">Back home</a></p>
</body>
</html>`);
  } catch (error) {
    next(error);
  }
});

// Step 11: remove the authentication cookie when the user logs out.
app.post("/api/logout", (req, res) => {
  res.clearCookie("token", COOKIE_OPTIONS);
  res.json({ message: "Logged out." });
});

// Report unexpected errors instead of hiding them behind a success response.
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({ message: "An unexpected server error occurred." });
});

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === "replace_this_with_a_long_random_secret") {
  throw new Error("Set JWT_SECRET in .env to a long, unique secret before starting the server.");
}

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`User Management app running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error);
    process.exitCode = 1;
  });
