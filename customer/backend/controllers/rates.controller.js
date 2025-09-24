import Rate from '../models/Rate.js';

export async function getLatestRates(req, res) {
  const latest = await Rate.findOne().sort({ date: -1, createdAt: -1 });
  res.json(latest || { goldRate: 0, silverRate: 0, date: new Date().toISOString() });
}

