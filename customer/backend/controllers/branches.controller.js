import Branch from '../models/Branch.js';

export async function listBranches(req, res) {
  const items = await Branch.find().sort({ name: 1 });
  res.json(items);
}

