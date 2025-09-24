import Joi from 'joi';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';

export const loginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required()
});

export async function login(req, res) {
  const { username, password } = req.body;
  const user = await Admin.findOne({ username });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await user.verifyPassword(password);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ sub: user._id, username: user.username, role: user.role }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '8h' });
  res.json({ token, user: { id: user._id, username: user.username, role: user.role } });
}

export async function verifyToken(req, res) {
  res.json({ 
    valid: true, 
    user: { 
      id: req.user.sub, 
      username: req.user.username, 
      role: req.user.role 
    } 
  });
}

export async function seedAdmin(req, res) {
  if ((process.env.ALLOW_SEED || 'false') !== 'true') return res.status(403).json({ message: 'Seeding disabled' });
  const { username = 'admin', password = 'admin123' } = req.body || {};
  const exists = await Admin.findOne({ username });
  if (exists) return res.json({ message: 'Admin exists' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await Admin.create({ username, passwordHash, role: 'admin' });
  res.status(201).json({ id: user._id, username: user.username });
}

