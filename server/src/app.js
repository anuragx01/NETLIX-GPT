const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const morgan = require("morgan");

const env = require("./config/env");
const { apiLimiter } = require("./middleware/rateLimit.middleware");
const errorHandler = require("./middleware/error.middleware");
const notFound = require("./middleware/notFound.middleware");
const authRoutes = require("./routes/auth.routes");
const profileRoutes = require("./routes/profile.routes");
const movieRoutes = require("./routes/movie.routes");
const aiRoutes = require("./routes/ai.routes");
const watchlistRoutes = require("./routes/watchlist.routes");
const adminRoutes = require("./routes/admin.routes");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true
  })
);
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());
app.use(mongoSanitize());

if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Streaming Platform API is healthy"
  });
});

app.use("/api", apiLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
