const mongoose = require('mongoose');

const faceDataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true, // Satu user hanya boleh punya satu set data wajah
  },
  // Face descriptor adalah array angka (Float32Array) yang mewakili fitur wajah.
  // Di MongoDB, kita simpan sebagai array of Numbers. Face-API.js menghasilkan 128 angka.
  descriptor: {
    type: [Number], // Array of numbers
    required: true,
  },
}, { timestamps: true });

const FaceData = mongoose.model('FaceData', faceDataSchema);
module.exports = FaceData;
