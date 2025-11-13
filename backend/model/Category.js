import mongoose from 'mongoose'

const categorySchema = new mongoose.Schema({
  categoryId: { type: String, unique: true, index: true },
  name: { type: String, required: true, unique: true },
  description: { type: String },
}, {
  versionKey: false,
  timestamps: true,
})

export default mongoose.model('Category', categorySchema)
