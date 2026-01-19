const mongoose = require('mongoose');
const bookingSchema = new mongoose.Schema({
  patientName: String,
  contact: String,
  hospital: String,
  emergency: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Booking', bookingSchema);