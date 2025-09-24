import Joi from 'joi';
import Rate from '../models/Rate.js';

export const setRateSchema = Joi.object({
  date: Joi.date().iso().default(() => new Date().toISOString()),
  goldRate: Joi.number().min(0).required(),
  silverRate: Joi.number().min(0).required()
});

export async function listRates(req, res) {
  const items = await Rate.find().sort({ date: -1 });
  res.json(items);
}

export async function setRate(req, res) {
  const { date, goldRate, silverRate } = req.body;
  const existing = await Rate.findOne({ date: { $gte: new Date(date).setHours(0,0,0,0), $lte: new Date(date).setHours(23,59,59,999) } });
  if (existing) {
    existing.goldRate = goldRate;
    existing.silverRate = silverRate;
    await existing.save();
    return res.json(existing);
  }
  const created = await Rate.create({ date, goldRate, silverRate });
  res.status(201).json(created);
}

