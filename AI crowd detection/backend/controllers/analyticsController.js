import Upload from "../models/Upload.js";

export const getAnalytics = async (req, res) => {
  const data = await Upload.find().sort({ date: -1 });

  if (!data.length) return res.json({ data: [] });
  const mostCrowded = data.reduce((a, b) =>
    a.density > b.density ? a : b, data[0]);

  const leastCrowded = data.reduce((a, b) =>
    a.density < b.density ? a : b, data[0]);

  res.json({ data, mostCrowded, leastCrowded });
};