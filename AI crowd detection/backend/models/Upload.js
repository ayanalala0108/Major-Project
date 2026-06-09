import mongoose from "mongoose";


const uploadSchema = new mongoose.Schema({
  zone: { type: String, required: true },
  count: { type: Number, required: true },
  density: { type: Number, required: true },
  status: { type: String, required: true },
  alert: { type: Boolean, default: false },
  filename: { type: String, required: true },
  limit: { type: Number, required: true },
  date: { type: Date, default: Date.now },
});

export default mongoose.model("Upload", uploadSchema);

