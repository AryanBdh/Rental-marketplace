import Item from "../model/Item.js";
import TokenVerify from "../middleware/TokenVerify.js";

class ItemController {
  // list all items (public)
  async index(req, res) {
    try {
      const items = await Item.find({}).populate('owner', 'name email').populate('category', 'name');
      return res.status(200).json(items);
    } catch (err) {
      console.error('Failed to list items', err);
      return res.status(500).json({ status: false, message: 'Failed to list items' });
    }
  }

  // create item (requires auth)
  async store(req, res) {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      const payload = TokenVerify.verifyToken(token);
      if (!payload) return res.status(401).json({ status: false, message: 'Unauthorized' });

      const ownerId = payload.id;

      // Support both JSON body and multipart/form-data (files handling not implemented here)
      const data = {
        name: req.body.name,
        description: req.body.description,
        price: Number(req.body.price) || 0,
        priceUnit: req.body.priceUnit || 'day',
        category: req.body.category || undefined,
        condition: req.body.condition || 'good',
        owner: ownerId,
      };

      // images: if sent as JSON array in body
      if (req.body.images && Array.isArray(req.body.images)) {
        data.images = req.body.images;
      }

      const item = new Item(data);
      await item.save();
      return res.status(201).json({ status: true, message: 'Item created', item });
    } catch (err) {
      console.error('Failed to create item', err);
      return res.status(500).json({ status: false, message: 'Failed to create item', error: err.message });
    }
  }

  // show item
  async show(req, res) {
    try {
      const item = await Item.findById(req.params.id).populate('owner', 'name email').populate('category', 'name');
      if (!item) return res.status(404).json({ status: false, message: 'Item not found' });
      return res.status(200).json(item);
    } catch (err) {
      return res.status(500).json({ status: false, message: 'Failed to fetch item' });
    }
  }
}

export default ItemController;
