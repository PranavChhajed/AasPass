const express = require('express');
const router = express.Router();
const {
  getNearbyRequests,
  createRequest,
  getRequest,
  addResponse,
  updateStatus,
  getMyRequests,
  deleteRequest
} = require('../controllers/requestController');
const { upload } = require('../../config/cloudinary');
const { protect } = require('../middleware/auth');

router.route('/nearby').get(protect, getNearbyRequests);
router.route('/me').get(protect, getMyRequests);
router.route('/').post(protect, upload.single('image'), createRequest);
router.route('/:id').get(getRequest);
router.route('/:id/respond').post(protect, addResponse);
router.route('/:id/status').patch(protect, updateStatus);
router.route('/:id').delete(protect, deleteRequest);

module.exports = router;
