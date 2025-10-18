const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
    name: { type: String, required: true },
    date: { type: String, required: true },
    timestamp: { type: Date, required: true },
});

const Attendance = mongoose.model('Attendance', AttendanceSchema);

module.exports = Attendance;
