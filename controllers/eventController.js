const { Event, Venue, Attendee, Registration } = require('../models');

// GET /events
const getAllEvents = async (req, res, next) => {
  try {
    const events = await Event.findAll({
      include: [{ model: Venue, attributes: ['id', 'name', 'city'] }],
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
};

// GET /events/:id
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findByPk(req.params.id, {
      include: [
        { model: Venue, attributes: ['id', 'name', 'address', 'city', 'capacity'] },
        {
          model: Attendee,
          through: { attributes: ['id', 'registeredAt', 'status'] },
          attributes: ['id', 'name', 'email'],
        },
      ],
    });
    if (!event) {
      return res.status(404).json({ error: 'Not Found', message: 'Event not found' });
    }
    res.json(event);
  } catch (err) {
    next(err);
  }
};

// POST /events
const createEvent = async (req, res, next) => {
  try {
    const { title, description, category, eventDate, ticketPrice, maxSlots, venueId } = req.body;
    if (!title || title.trim() === '') {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "title" is required' });
    }
    if (!eventDate) {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "eventDate" is required' });
    }
    if (!maxSlots || isNaN(maxSlots) || maxSlots <= 0) {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "maxSlots" must be a positive number' });
    }
    if (!venueId) {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "venueId" is required' });
    }
    const venue = await Venue.findByPk(venueId);
    if (!venue) {
      return res.status(404).json({ error: 'Not Found', message: 'Venue not found' });
    }
    if (maxSlots > venue.capacity) {
      return res.status(400).json({ error: 'Validation Error', message: `maxSlots (${maxSlots}) cannot exceed venue capacity (${venue.capacity})` });
    }
    const event = await Event.create({ title: title.trim(), description, category, eventDate, ticketPrice: ticketPrice || 0, maxSlots, venueId });
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
};

// PUT /events/:id
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Not Found', message: 'Event not found' });
    }
    const { title, description, category, eventDate, ticketPrice, maxSlots, venueId } = req.body;
    if (venueId) {
      const venue = await Venue.findByPk(venueId);
      if (!venue) {
        return res.status(404).json({ error: 'Not Found', message: 'Venue not found' });
      }
    }
    await event.update({ title, description, category, eventDate, ticketPrice, maxSlots, venueId });
    res.json(event);
  } catch (err) {
    next(err);
  }
};

// DELETE /events/:id
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Not Found', message: 'Event not found' });
    }
    await event.destroy();
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllEvents, getEventById, createEvent, updateEvent, deleteEvent };
