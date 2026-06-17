const mongoose = require("mongoose");

const watchlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    tmdbId: {
      type: Number,
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    posterPath: String,
    backdropPath: String,
    mediaType: {
      type: String,
      enum: ["movie", "tv"],
      default: "movie"
    },
    releaseDate: String,
    voteAverage: Number,
    notes: {
      type: String,
      maxlength: 500,
      default: ""
    },
    isFavorite: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

watchlistSchema.index({ user: 1, tmdbId: 1, mediaType: 1 }, { unique: true });

module.exports = mongoose.model("Watchlist", watchlistSchema);
