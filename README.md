# 📤 File Uploader API

This project was created as part of the `HollowDev challenge` from [this link](https://github.com/MicroClub-USTHB/Hollow-Dev/blob/main/easy/fileUploader.md)  
You can also find more great challenges in the same repository.

## 📝 Description

A simple Node.js + Express REST API for uploading, storing, retrieving, downloading, updating, and deleting files along with their metadata. Files are stored on the server, and metadata is saved in MongoDB.

## 📦 Features

- ✅ Upload files via `multipart/form-data`
- 📂 Store file metadata in MongoDB
- 🔍 List all uploaded files
- 🔐 Get file metadata by ID
- ✏️ Update an existing file
- 📥 Download files by ID
- ❌ Delete files and their metadata
- 🧾 Logs each request for development

## 🚀 Tech Stack

- **Node.js** + **Express**
- **MongoDB** with **Mongoose**
- **Multer** (file uploads)
- **dotenv** (env variables)
- **Nodemon** (dev auto-reload)

## 📁 Project Structure

    project-root/
    ├── uploads/                  # Folder to store uploaded files
    │
    ├── Database/                 # Database-related files
    │   ├── models/               # Mongoose models
    │   │   └── file.js           # Defines the schema for uploaded files
    │   └── connectDB.js          # MongoDB connection logic
    │
    ├── server.js                 # Main server entry point
    ├── .env                      # Environment variables
    ├── package.json              # Project metadata and dependencies
    └── README.md                 # Project documentation

## 📥 API Endpoints

### 1. **Upload a File**

**POST** `/api/files`

**Body:** FormData with file field

```yaml
FormData: { file: <your_file> }
```

**Description:**

- Stores file in `/uploads` directory
- Saves metadata in MongoDB

---

### 2. **List All Files**

**GET** `/api/files`

---

### 3. **Get File Metadata by ID**

**GET** `/api/files/:id`

---

### 4. **Update File by ID**

**PUT** `/api/files/:id`

```yaml
FormData: { file: <new_file> }
```

---

### 5. **Download File by ID**

**GET** `/api/files/:id/download`

---

### 6. **Delete File by ID**

**DELETE** `/api/files/:id`

<br/>
<br/>

## ⚙️ Environment Setup

Create a `.env` file in the root:

```env
PORT=5000
DATABASE_URL= YOUR_MONGO_DB_URL
```

## 📦 Installation & Run

```bash
  # 1. Clone the repository
  git clone https://github.com/moussahl/File-Uploader-API.git

  # 2. Install dependencies
  npm install

  # 3. Start the server
  nodemon server.js
```

Server will run at: `http://localhost:5000`

## 🧪 Future Improvements

- Add authentication (JWT)

- File type & size validation

- Support for cloud storage (e.g. AWS S3)

- UI for file uploads (React, Vue, etc.)

# 🪪 License

MIT — free as in freedom.
