import mongoose from 'mongoose'

const paymentSchema = new mongoose.Schema({
  paymentId: { type: String, unique: true, index: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
  renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['card', 'paypal', 'bank-transfer', 'cash'], default: 'card' },
  date: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  amount: { type: Number, required: true },
  meta: { type: mongoose.Schema.Types.Mixed },
}, {
  versionKey: false,
  timestamps: true,
})

export default mongoose.model('Payment', paymentSchema)
