const controller = require('../controllers/attendanceController');

console.log('=== CHECKING CONTROLLER FUNCTIONS ===');
const functions = [
  'markAttendance',
  'getAttendanceRecords', 
  'updateAttendanceRecord',
  'deleteAttendanceRecord',
  'generateAttendanceCode',
  'redeemAttendanceCode',
  'getCodeLog',
  'expireCode',
  'getAttendanceUsageByCode',
  'getMyAttendance',
  'getCodeById',
  'updateCode',
  'deleteCode'
];

functions.forEach(func => {
  console.log(`${func}: ${typeof controller[func]}`);
});

console.log('=== CHECK COMPLETE ===');