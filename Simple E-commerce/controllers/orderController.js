const Order = require('../models/orderModel');

exports.processOrder = async (req, res) => {
    try {
        const { items, total } = req.body;
        
        if (!items || items.length === 0) {
            return res.status(400).json({ error: 'Cannot process an empty cart' });
        }

        const newOrder = await Order.create({
            user: req.user.id,
            items: items.map(item => ({
                productId: item._id, 
                name: item.name,
                quantity: item.quantity,
                price: item.price
            })),
            total
        });

        res.status(201).json({ 
            message: 'Order processed successfully', 
            order: newOrder 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to process order' });
    }
};