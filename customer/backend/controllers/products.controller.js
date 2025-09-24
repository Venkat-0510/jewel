import Joi from 'joi';
import Product from '../models/Product.js';

export const listSchema = Joi.object({
  q: Joi.string().allow(''),
  category: Joi.string().valid('Rings', 'Necklaces', 'Earrings', 'Bangles', 'Bracelets', 'Sets'),
  minPrice: Joi.number().min(0),
  maxPrice: Joi.number().min(0),
  metalType: Joi.string().valid('Gold', 'Silver', 'Platinum'),
  stoneType: Joi.string().valid('None', 'Diamond', 'Emerald', 'Ruby', 'Sapphire', 'Other'),
  collection: Joi.string().valid('Wedding', 'Daily Wear', 'Diamond Specials', 'Festive Offers'),
  sort: Joi.string().valid('newest', 'oldest', 'price-low', 'price-high', 'name', 'popularity').default('newest'),
  limit: Joi.number().integer().min(1).max(100).default(20),
  page: Joi.number().integer().min(1).default(1)
});

export async function listProducts(req, res) {
  const { q, category, minPrice, maxPrice, metalType, stoneType, collection, sort, limit, page } = req.query;
  const filter = {};
  
  // Enhanced search - search in name, description, tags, and SKU
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
      { tags: { $in: [new RegExp(q, 'i')] } },
      { sku: { $regex: q, $options: 'i' } }
    ];
  }
  
  if (category) filter.category = category;
  if (metalType) filter.metalType = metalType;
  if (stoneType) filter.stoneType = stoneType;
  if (collection) filter.collections = collection;
  if (minPrice || maxPrice) filter.price = { ...(minPrice && { $gte: minPrice }), ...(maxPrice && { $lte: maxPrice }) };

  // Enhanced sorting options
  let sortOption = { createdAt: -1 }; // default: newest first
  switch (sort) {
    case 'oldest':
      sortOption = { createdAt: 1 };
      break;
    case 'price-low':
      sortOption = { price: 1 };
      break;
    case 'price-high':
      sortOption = { price: -1 };
      break;
    case 'name':
      sortOption = { name: 1 };
      break;
    case 'popularity':
      // For now, use creation date as popularity proxy
      // In future, this could be based on views, bookings, etc.
      sortOption = { createdAt: -1 };
      break;
    default:
      sortOption = { createdAt: -1 };
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limit),
    Product.countDocuments(filter)
  ]);
  
  res.json({ 
    items, 
    total, 
    page, 
    pages: Math.ceil(total / limit),
    limit,
    hasMore: page < Math.ceil(total / limit)
  });
}

export async function getProduct(req, res) {
  const item = await Product.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Product not found' });
  res.json(item);
}

