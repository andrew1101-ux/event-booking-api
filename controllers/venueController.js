const { Venue, Event } = require('../models');

// GET /venues
const getAllVenues = async (req, res, next) => {
  try {
    const venues = await Venue.findAll();
    res.json(venues);
  } catch (err) {
    next(err);
  }
};

// GET /venues/:id
const getVenueById = async (req, res, next) => {
  try {
    const venue = await Venue.findByPk(req.params.id, {
      include: [{ model: Event, attributes: ['id', 'title', 'category', 'eventDate', 'maxSlots'] }],
    });
    if (!venue) {
      return res.status(404).json({ error: 'Not Found', message: 'Venue not found' });
    }
    res.json(venue);
  } catch (err) {
    next(err);
  }
};

// POST /venues
const createVenue = async (req, res, next) => {
  try {
    const { name, address, city, capacity, contactEmail } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "name" is required' });
    }
    if (!address || address.trim() === '') {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "address" is required' });
    }
    if (!city || city.trim() === '') {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "city" is required' });
    }
    if (!capacity || isNaN(capacity) || capacity <= 0) {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "capacity" must be a positive number' });
    }
    const venue = await Venue.create({ name: name.trim(), address: address.trim(), city: city.trim(), capacity, contactEmail });
    res.status(201).json(venue);
  } catch (err) {
    next(err);
  }
};

// PUT /venues/:id
const updateVenue = async (req, res, next) => {
  try {
    const venue = await Venue.findByPk(req.params.id);
    if (!venue) {
      return res.status(404).json({ error: 'Not Found', message: 'Venue not found' });
    }
    const { name, address, city, capacity, contactEmail } = req.body;
    if (capacity !== undefined && (isNaN(capacity) || capacity <= 0)) {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "capacity" must be a positive number' });
    }
    await venue.update({ name, address, city, capacity, contactEmail });
    res.json(venue);
  } catch (err) {
    next(err);
  }
};

// DELETE /venues/:id
const deleteVenue = async (req, res, next) => {
  try {
    const venue = await Venue.findByPk(req.params.id);
    if (!venue) {
      return res.status(404).json({ error: 'Not Found', message: 'Venue not found' });
    }
    await venue.destroy();
    res.json({ message: 'Venue deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllVenues, getVenueById, createVenue, updateVenue, deleteVenue };
