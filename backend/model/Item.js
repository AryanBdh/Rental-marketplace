import mongoose from 'mongoose'

const itemSchema = new mongoose.Schema({
  itemId: { type: String, unique: true, index: true, default: () => new mongoose.Types.ObjectId().toString() },
  name: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  description: { type: String },
  images: [{ type: String }],
  condition: { type: String, enum: ['new', 'like-new', 'good', 'fair', 'poor'], default: 'good' },
  price: { type: Number, required: true },
  priceUnit: { type: String, enum: ['day','month'], default: 'day' },
  availability: { type: Boolean, default: true },
  reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }],
}, {
  versionKey: false,
  timestamps: true,
})

// Optional virtuals / toJSON could be added later (e.g. prefixing image paths)

export default mongoose.model('Item', itemSchema)
