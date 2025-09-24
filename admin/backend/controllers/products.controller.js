import Joi from 'joi';
import Product from '../models/Product.js';

export const upsertSchema = Joi.object({
  name: Joi.string().required(),
  sku: Joi.string().allow('', null),
  category: Joi.string().valid('Rings', 'Necklaces', 'Earrings', 'Bangles', 'Bracelets', 'Sets').required(),
  collections: Joi.array().items(Joi.string().valid('Wedding', 'Daily Wear', 'Diamond Specials', 'Festive Offers')).default([]),
  tags: Joi.array().items(Joi.string()).default([]),
  metalType: Joi.string().valid('Gold', 'Silver', 'Platinum').required(),
  stoneType: Joi.string().valid('None', 'Diamond', 'Emerald', 'Ruby', 'Sapphire', 'Other').default('None'),
  purity: Joi.string().allow('', null),
  weight: Joi.number().min(0).allow(null),
  size: Joi.string().allow('', null),
  makingCharges: Joi.number().min(0).allow(null),
  price: Joi.number().min(0).allow(null),
  description: Joi.string().allow('', null),
  images: Joi.array().items(Joi.object({ url: Joi.string().required(), alt: Joi.string().allow('', null) })).default([]),
  metadata: Joi.object().unknown(true)
});

export async function listProducts(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Build filter object
    const filter = {};
    if (req.query.q) {
      filter.$or = [
        { name: { $regex: req.query.q, $options: 'i' } },
        { description: { $regex: req.query.q, $options: 'i' } },
        { sku: { $regex: req.query.q, $options: 'i' } }
      ];
    }
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.metalType) {
      filter.metalType = req.query.metalType;
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }
    
    // Get total count
    const total = await Product.countDocuments(filter);
    
    // Get products with pagination
    const items = await Product.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const pages = Math.ceil(total / limit);
    
    res.json({
      items,
      total,
      page,
      pages,
      limit
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Error fetching products' });
  }
}

export async function getProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
}

export async function createProduct(req, res) {
  const product = await Product.create(req.body);
  res.status(201).json(product);
}

export async function updateProduct(req, res) {
  const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: 'Not found' });
  res.json(updated);
}

export async function deleteProduct(req, res) {
  const deleted = await Product.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Not found' });
  res.json({ success: true });
}

