import Booking from '../models/Booking.js';

export async function listCustomers(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const searchQuery = req.query.q || '';
    const phoneSearch = req.query.phone || '';
    
    // Build match stage for filtering
    let matchStage = {};
    
    if (searchQuery) {
      matchStage.name = { $regex: searchQuery, $options: 'i' };
    }
    
    if (phoneSearch) {
      matchStage.phone = { $regex: phoneSearch, $options: 'i' };
    }
    
    // Apply filters if any exist
    const pipeline = [];
    if (Object.keys(matchStage).length > 0) {
      pipeline.push({ $match: matchStage });
    }
    
    // Group by customer info
    pipeline.push(
      { $group: { _id: { name: '$name', phone: '$phone', email: '$email' }, count: { $sum: 1 } } },
      { $project: { _id: 0, name: '$_id.name', phone: '$_id.phone', email: '$_id.email', bookings: '$count' } },
      { $sort: { bookings: -1 } },
      { $skip: skip },
      { $limit: limit }
    );
    
    const agg = await Booking.aggregate(pipeline);
    
    // Get total count with the same filters
    const countPipeline = [];
    if (Object.keys(matchStage).length > 0) {
      countPipeline.push({ $match: matchStage });
    }
    
    countPipeline.push(
      { $group: { _id: { name: '$name', phone: '$phone', email: '$email' } } },
      { $count: 'total' }
    );
    
    const totalAgg = await Booking.aggregate(countPipeline);
    const total = totalAgg[0]?.total || 0;
    const pages = Math.ceil(total / limit);
    
    res.json({
      items: agg,
      total,
      page,
      pages,
      limit
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ message: 'Error fetching customers' });
  }
}

export async function getCustomerHistory(req, res) {
  const { phone } = req.params;
  const items = await Booking.find({ phone }).sort({ createdAt: -1 }).populate('product').populate('store');
  res.json(items);
}

