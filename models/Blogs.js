const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: String,
    content: String,
    imageUrl: String,
    authorId: String,
    authorEmail: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Blog", blogSchema);