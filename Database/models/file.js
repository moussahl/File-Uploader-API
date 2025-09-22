const mongoose = require("mongoose");

const fileSchema = mongoose.Schema({
  filename: String,
  originalname: String,
  mimetype: String,
  size: Number,
  path: String,
  
}, {
  timestamps: true,
});

const fileModel= mongoose.model("file", fileSchema, "file_uploader");


module.exports = fileModel