const mongoose = require('mongoose');

const FaceSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    descriptor: { type: [Number], required: true },
});

const Face = mongoose.model('Face', FaceSchema);

module.exports = Face;
