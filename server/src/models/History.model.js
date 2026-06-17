const mongoose = require("mongoose");

const historySchema = new mongoose.Schema(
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
    mediaType: {
      type: String,
      enum: ["movie", "tv"],
      default: "movie"
    },
    watchedAt: {
      type: Date,
      default: Date.now
    },
    progressSeconds: {
      type: Number,
      default: 0
    },
    durationSeconds: {
      type: Number,
      default: 0
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

historySchema.index({ user: 1, watchedAt: -1 });

module.exports = mongoose.model("History", historySchema);
