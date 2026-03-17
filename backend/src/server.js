require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const profileRoutes = require("./routes/profiles");
const followRoutes = require("./routes/follows");
const uploadRoutes = require("./routes/uploads");
const letterRoutes = require("./routes/letters");

const app = express();

const apiWindowMs = Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000;
const apiMax = Number(process.env.RATE_LIMIT_MAX) || 300;
const authMax = Number(process.env.RATE_LIMIT_AUTH_MAX) || 7;
const uploadMax = Number(process.env.RATE_LIMIT_UPLOAD_MAX) || 4;

const apiLimiter = rateLimit({
  windowMs: apiWindowMs,
  limit: apiMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many requests, please try again later." },
});

const authLimiter = rateLimit({
  windowMs: apiWindowMs,
  limit: authMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many auth requests, please try again later." },
});

const uploadLimiter = rateLimit({
  windowMs: apiWindowMs,
  limit: uploadMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many upload requests, please try again later." },
});

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*",
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/follows", followRoutes);
app.use("/api/uploads", uploadLimiter, uploadRoutes);
app.use("/api/letters", letterRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

const port = Number(process.env.PORT) || 4000;

connectDB()
  .then(() => {
    const server = app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`\n❌ Port ${port} is already in use.`);
        console.error(`\nTo fix this, run: lsof -ti:${port} | xargs kill -9\n`);
        process.exit(1);
      } else {
        console.error('Server error:', error);
        process.exit(1);
      }
    });
  })
  .catch((error) => {
    console.error("Failed to connect to MongoDB", error);
    process.exit(1);
  });
