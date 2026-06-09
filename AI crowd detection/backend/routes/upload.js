import express from "express";
import multer from "multer";
import { analyzeMultiZoneVideo } from "../controllers/uploadController.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post("/", upload.fields([
  { name: "zone1", maxCount: 1 },
  { name: "zone2", maxCount: 1 },
  { name: "zone3", maxCount: 1 }
]), analyzeMultiZoneVideo);
export default router;