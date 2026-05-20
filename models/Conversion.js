const mongoose = require("mongoose");

const conversionSchema = new mongoose.Schema({
  originalName: String,

  outputFormat: String,

  outputUrl: String,

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Conversion", conversionSchema);
