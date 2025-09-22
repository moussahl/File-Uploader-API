// ==== Core Node.js Modules ====
const path = require("path");
const fs = require("fs");

// ==== Third-Party Packages ====
const express = require("express");
const dotenv = require("dotenv");
const multer = require("multer");
const cors = require("cors");

// ==== Load Environment Variables ====
dotenv.config();

// ==== Custom Modules ====
const connectToDB = require("./Database/connectDB");
const fileModel = require("./Database/models/file");

// ==== App Configuration ====
const app = express();
const port = process.env.PORT || 5000;

// ==== Middleware ====
app.use(express.json());
app.use(cors());

// ==== Multer Setup for File Uploads ====
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    // Add unique random suffix to file name
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    // Extract the original file extension
    const extension = path.extname(file.originalname);
    // Combine fieldname, unique suffix, and extension
    cb(null, file.fieldname + "-" + uniqueSuffix + extension);
  },
});

const upload = multer({ storage: storage });



// === MIDDLEWARES ===

// log each request method, path, and time
app.use((req, res, next) => {
  console.log(
    `${req.method} request to ${req.path} at ${new Date().toUTCString()}`
  );
  next();
});


// === ROUTES ===

//Uplaod file and save its metadata in to DB
app.post("/api/files", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    const { filename, originalname, mimetype, size, path } = req.file;

    const existingFile = await fileModel.findOne({ originalname, size });
    if (existingFile)
      return res
        .status(409)
        .json({ message: "File already exists", file: existingFile });

    const file = await fileModel.create({
      filename,
      originalname,
      mimetype,
      size,
      path,
    });

    res.json({ message: "file created successfully", file });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

//Get all files
app.get("/api/files", async (req, res) => {
  try {
    const files = await fileModel.find();
    if (!files) return res.status(404).json("files not found");
    res.json(files);
  } catch (error) {
    res.json(error);
  }
});


//Get file by id
app.get("/api/file/:id/download", async (req, res) => {
  const id = req.params.id;
  if (!id) return res.json({ message: "ID is required" });
  try {
    const file = await fileModel.findById(id);
    if (!file) return res.json({ message: "file not found" });

    // Resolve the absolute file path

    //-----first option but not safe --------
    /* const filePath = path.resolve(file.path);
    res.sendFile(filePath, (err) => {
      if (err) {
        console.log("Error sending file:", err);
        return res.json({ error: "Error retrieving the file" });
      }
    }); */

    //---------- second option and it is safe ------------

    /* const fileName = file.filename;
    if(!fileName) return res.json("File name not foun")
    const safePath = path.join(__dirname, "uploads", fileName);
    res.sendFile(safePath); */

    //third option and the best one
    const fileName = file.filename;
    if (!fileName) return res.json({ message: "File name not foun" });
    res.sendFile(fileName, { root: path.join(__dirname, "uploads") });
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


//Get metadata file by id
app.get("/api/files/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) return res.json({ message: "ID is required" });

    const file = await fileModel.findById(id);
    if (!file) return res.json({ message: "file not found" });
    res.json(file);
  } catch (error) {
    res.json(error);
  }
});

//Update file and its metadata by id
app.put("/api/files/:id", upload.single("file"), async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) return res.json({ message: "ID is required" });

    if (!req.file) return res.status(400).json({ message: "no file uploaded" });

    const file = await fileModel.findById(id);
    if (!file) return res.status(404).json({ message: "file not found" });

    const oldFilePath = path.join(__dirname, "uploads", file.filename);
    fs.unlink(oldFilePath, (err) => {
      if (err) {
        console.error("Old file deletion error:", err);
      }
    });

    const { filename, originalname, mimetype, size, path: filePath } = req.file;
    file.filename = filename;
    file.originalname = originalname;
    file.mimetype = mimetype;
    file.size = size;
    file.path = filePath;

    await file.save();

    res.json({ message: "File updated successfully", file });
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

//Delete file and its metadata by id
app.delete("/api/files/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) return res.json({ messag: "id is required" });

    const file = await fileModel.findById(req.params.id);
    if (!file) return res.status(404).json({ message: "File not found" });

    //Delete file from filesystem
    const fileName = file.filename;
    if (!fileName) return res.json("File name not foun");
    const safePath = path.join(__dirname, "uploads", fileName);

    fs.unlink(safePath, async (err) => {
      if (err) {
        console.log("File system delete error:", err);
        return res.status(500).json({ error: "File deletion failed" });
      }
    });

    await file.deleteOne();
    res.json({ message: "File deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: err.message || "Server error" });
  }
});

// === 404 HANDLER ===
app.use((req, res) => {
  res.status(404).json({ message: "URL not found" });
});

// === START SERVER ===
async function startServer() {
  try {
    await connectToDB(process.env.DATABASE_URL);
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
}

startServer();
