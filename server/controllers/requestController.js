const Request = require('../models/Request');

// @desc    Get nearby requests
// @route   GET /api/requests/nearby?lat=X&lng=Y&radius=5
exports.getNearbyRequests = async (req, res) => {
  try {
    const { lat, lng, radius = 5 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, message: 'Please provide lat and lng' });
    }

    const radiusInRadians = radius / 6378.1;

    const twoHrsAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    
    const requests = await Request.find({
      location: {
        $geoWithin: {
          $centerSphere: [[parseFloat(lng), parseFloat(lat)], radiusInRadians]
        }
      },
      $or: [
        { status: { $in: ['open', 'help_offered'] }, createdAt: { $gte: twoHrsAgo } },
        { status: 'completed', completedAt: { $gte: twoHrsAgo } }
      ]
    }).populate('user', 'name').sort('-createdAt');

    res.status(200).json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// @desc    Get current logged in user's requests
// @route   GET /api/requests/me
exports.getMyRequests = async (req, res) => {
  try {
    const posted = await Request.find({ user: req.user.id })
      .populate('user', 'name')
      .populate('responses.user', 'name')
      .sort('-createdAt');
      
    const helped = await Request.find({ 'responses.user': req.user.id })
      .populate('user', 'name')
      .populate('responses.user', 'name')
      .sort('-createdAt');
      
    res.status(200).json({ success: true, data: { posted, helped } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// @desc    Create new request
// @route   POST /api/requests
exports.createRequest = async (req, res) => {
  try {
    const { title, description, lat, lng, address, contactInfo } = req.body;
    let imageUrl = null;

    if (req.file) {
      imageUrl = req.file.path;
    }

    const request = await Request.create({
      title,
      description,
      location: {
        type: 'Point',
        coordinates: [parseFloat(lng), parseFloat(lat)],
        address
      },
      imageUrl,
      contactInfo,
      user: req.user.id
    });

    res.status(201).json({ success: true, data: request });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid data', error: error.message });
  }
};

// @desc    Get single request
// @route   GET /api/requests/:id
exports.getRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id).populate('user', 'name');
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    res.status(200).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

// @desc    Add response to request
// @route   POST /api/requests/:id/respond
exports.addResponse = async (req, res) => {
  try {
    const { message, contact } = req.body;
    
    // Using findByIdAndUpdate bypasses full-document validation, which prevents 
    // old/corrupted requests that are missing top-level fields from crashing the server.
    const request = await Request.findByIdAndUpdate(
      req.params.id,
      {
        $push: { responses: { user: req.user._id, message, contact } },
        $set: { status: 'help_offered' }
      },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    res.status(200).json({ success: true, data: request });
  } catch (error) {
    console.error("RESPOND 500 ERROR:", error);
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// @desc    Update request status
// @route   PATCH /api/requests/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Only allow creator to mark as completed
    if (status === 'completed' && request.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to complete this request' });
    }

    request.status = status;
    if (status === 'completed') {
      request.completedAt = Date.now();
    }
    
    await request.save();

    res.status(200).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// @desc    Delete request
// @route   DELETE /api/requests/:id
exports.deleteRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Check ownership
    if (request.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this request' });
    }

    await request.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};
