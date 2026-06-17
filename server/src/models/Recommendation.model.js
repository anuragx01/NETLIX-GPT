const mongoose = require("mongoose");

const recommendationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    prompt: {
      type: String,
      required: true,
      trim: true
    },
    provider: {
      type: String,
      enum: ["openai", "gemini", "fallback"],
      default: "fallback"
    },
    parsedQuery: {
      type: String,
      default: ""
    },
    genres: [String],
    recommendations: [
      {
        tmdbId: Number,
        title: String,
        overview: String,
        posterPath: String,
        releaseDate: String,
        voteAverage: Number,
        reason: String
      }
    ],
    inputTokens: {
      type: Number,
      default: 0
    },
    outputTokens: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Recommendation", recommendationSchema);
