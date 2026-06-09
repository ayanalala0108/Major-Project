// import path from "path";
// import { exec } from "child_process";
// import Upload from "../models/Upload.js";

// export const analyzeVideo = async (req, res) => {
//   try {
//     const file = req.file;
//     const zone = req.body.zone;

//     const videoPath = path.join("uploads", file.filename);

//     const output = await new Promise((resolve, reject) => {
//       exec(`python ai/crowd.py "${videoPath}"`, (err, stdout) => {
//         if (err) reject(err);
//         else resolve(JSON.parse(stdout));
//       });
//     });

//     const record = await Upload.create({
//       zone,
//       count: output.count,
//       density: output.density,
//       status: output.status,
//       filename: file.filename
//     });

//     res.json(record);
//   } catch (e) {
//     res.status(500).json({ error: e.message });
//   }
// };
// backend/controllers/uploadController.js
import path from "path";
import { exec } from "child_process";
import Upload from "../models/Upload.js";

// Controller for multiple zones upload
export const analyzeMultiZoneVideo = async (req, res) => {
  try {
    const zones = ["zone1", "zone2", "zone3"];
    const results = [];

    for (let i = 0; i < zones.length; i++) {
      const zoneFiles = req.files[zones[i]];
      if (!zoneFiles || zoneFiles.length === 0) continue;

      const file = zoneFiles[0];
      const limit = parseInt(req.body[`limit${i + 1}`]) || 0;
      const videoPath = path.join("uploads", file.filename);

      // Call Python YOLO script
      const output = await new Promise((resolve, reject) => {
        exec(`python3 ai/crowd.py "${videoPath}"`, (err, stdout) => {
          if (err) reject(err);
          else resolve(JSON.parse(stdout));
        });
      });

      const record = await Upload.create({
        zone: `Zone ${i + 1}`,
        count: output.count,
        density: output.density,
        status: output.status,
        alert: output.alert || output.count > limit,
        filename: file.filename,
        limit,
      });

      results.push(record);
    }

    res.json({ message: "Videos analyzed", results });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
};