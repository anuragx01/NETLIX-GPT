const mongoose = require("mongoose");

const apiUsageSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true
    },
    provider: {
      type: String,
      required: true
    },
    endpoint: {
      type: String,
      required: true
    },
    success: {
      type: Boolean,
      default: true
    },
    costUnits: {
      type: Number,
      default: 1
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

apiUsageSchema.index({ provider: 1, createdAt: -1 });

module.exports = mongoose.model("ApiUsage", apiUsageSchema);
