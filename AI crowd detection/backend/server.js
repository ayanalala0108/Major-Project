// import express from "express";
// import mongoose from "mongoose";
// import dotenv from "dotenv";
// import cors from "cors";
// import multer from "multer";
// import path from "path";
// import { fileURLToPath } from "url";
// import fs from "fs";
// import { exec } from "child_process";
// import User from "./models/User.js";

// dotenv.config();
// const app = express();

// // ✅ Fix for __dirname in ES modules
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// // ✅ Middleware
// app.use(cors());
// app.use(express.json());

// // ✅ MongoDB Connection
// mongoose
//   .connect(process.env.MONGO_URI, {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
//   })
//   .then(() => console.log("✅ MongoDB connected"))
//   .catch((err) => console.error("❌ MongoDB connection error:", err));

// // ✅ Schema for crowd data

// const Upload = mongoose.model("Upload", uploadSchema);

// // ✅ Ensure uploads folder exists
// const uploadPath = path.join(__dirname, "uploads");
// if (!fs.existsSync(uploadPath)) fs.mkdirSync(uploadPath);

// // ✅ Multer storage for videos
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => cb(null, uploadPath),
//   filename: (req, file, cb) => {
//     const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
//     cb(null, uniqueSuffix + "-" + file.originalname);
//   },
// });
// const upload = multer({ storage });

// // ✅ Auth Routes
// app.post("/api/auth/signup", async (req, res) => {
//   try {
//     const { name, email, password } = req.body;
//     const existingUser = await User.findOne({ email });
//     if (existingUser) return res.status(400).json({ message: "User already exists" });

//     const newUser = new User({ name, email, password });
//     await newUser.save();
//     res.json({ message: "Signup successful" });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// app.post("/api/auth/login", async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ message: "User not found" });
//     if (user.password !== password)
//       return res.status(400).json({ message: "Invalid password" });
//     res.json({ message: "Login successful" });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// });

// // ✅ Upload and Analyze 3 Zone Videos
// // app.post("/api/upload", upload.fields([
// //   { name: "zone1", maxCount: 1 },
// //   { name: "zone2", maxCount: 1 },
// //   { name: "zone3", maxCount: 1 },
// // ]), async (req, res) => {
// //   try {
// //     const results = [];
// //     const zones = ["zone1", "zone2", "zone3"];

// //     for (let i = 0; i < zones.length; i++) {
// //       const videoFile = req.files[zones[i]] ? req.files[zones[i]][0] : null;
// //       const limit = parseInt(req.body[`limit${i + 1}`]);

// //       if (!videoFile) continue;

// //       // 🚀 Simulate or later replace with YOLO detection script
// //       const detectedPeople = Math.floor(Math.random() * (1000 - 100 + 1)) + 100;

// //       let status = detectedPeople > limit ? "danger" : "safe";

// //       const record = new Upload({
// //         zone: `Zone ${i + 1}`,
// //         limit,
// //         count: detectedPeople,
// //         status,
// //         filename: videoFile.filename,
// //       });
// //       await record.save();

// //       results.push({
// //         zone: `Zone ${i + 1}`,
// //         count: detectedPeople,
// //         limit,
// //         status,
// //       });
// //     }

// //     res.json({ results });
// //   } catch (err) {
// //     console.error(err);
// //     res.status(500).json({ error: "Error analyzing videos" });
// //   }
// // });

// app.post("/api/upload", upload.fields([
//   { name: "zone1", maxCount: 1 },
//   { name: "zone2", maxCount: 1 },
//   { name: "zone3", maxCount: 1 },
// ]), async (req, res) => {
//   try {
//     const results = [];
//     const zones = ["zone1", "zone2", "zone3"];

//     for (let i = 0; i < zones.length; i++) {
//       const videoFile = req.files[zones[i]] ? req.files[zones[i]][0] : null;
//       const limit = parseInt(req.body[`limit${i + 1}`]);

//       if (!videoFile) continue;

//       const videoPath = path.join(uploadPath, videoFile.filename);

//       // ⭐ Call python YOLO script
//       const output = await new Promise((resolve, reject) => {
//         exec(`python ai/crowd.py "${videoPath}"`, (error, stdout, stderr) => {
//           if (error) return reject(error);
//           try {
//             resolve(JSON.parse(stdout));
//           } catch {
//             reject("JSON parse error");
//           }
//         });
//       });

//       const detectedPeople = output.count;
//       const status = detectedPeople > limit ? "danger" : "safe";

//       const record = new Upload({
//         zone: `Zone ${i + 1}`,
//         limit,
//         count: detectedPeople,
//         status,
//         filename: videoFile.filename,
//       });
//       await record.save();

//       results.push({
//         zone: `Zone ${i + 1}`,
//         count: detectedPeople,
//         limit,
//         status,
//       });
//     }

//     res.json({ results });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Error analyzing videos" });
//   }
// });
// // ✅ Get all upload data for graph
// app.get("/api/uploads", async (req, res) => {
//   try {
//     const uploads = await Upload.find().sort({ date: -1 }).limit(15);
//     res.json(uploads);
//   } catch (err) {
//     res.status(500).json({ error: "Failed to fetch uploads" });
//   }
// });

// // ✅ Serve frontend
// app.use(express.static(path.join(__dirname, "../frontend")));
// app.get("/", (req, res) => {
//   res.sendFile(path.join(__dirname, "../frontend/upload.html"));
// });

// // ✅ Start Server
// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import uploadRoutes from "./routes/upload.js";
import analyticsRoutes from "./routes/analytics.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

mongoose.connect(process.env.MONGO_URI)
  .then(()=>console.log("Mongo connected"));
  // .catch((err) => console.error("Mongo connection error:", err));

app.use("/api/auth", authRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/analytics", analyticsRoutes);

app.listen(5000, ()=>console.log("Server running"));