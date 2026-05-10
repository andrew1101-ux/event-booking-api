const { Attendee, Event, Registration } = require('../models');

// GET /attendees
const getAllAttendees = async (req, res, next) => {
  try {
    const attendees = await Attendee.findAll();
    res.json(attendees);
  } catch (err) {
    next(err);
  }
};

// GET /attendees/:id
const getAttendeeById = async (req, res, next) => {
  try {
    const attendee = await Attendee.findByPk(req.params.id, {
      include: [
        {
          model: Event,
          through: { attributes: ['id', 'registeredAt', 'status'] },
          attributes: ['id', 'title', 'category', 'eventDate', 'ticketPrice'],
        },
      ],
    });
    if (!attendee) {
      return res.status(404).json({ error: 'Not Found', message: 'Attendee not found' });
    }
    res.json(attendee);
  } catch (err) {
    next(err);
  }
};

// POST /attendees
const createAttendee = async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "name" is required' });
    }
    if (!email || email.trim() === '') {
      return res.status(400).json({ error: 'Validation Error', message: 'Field "email" is required' });
    }
    const attendee = await Attendee.create({ name: name.trim(), email: email.trim(), phone });
    res.status(201).json(attendee);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'Validation Error', message: 'An attendee with this email already exists' });
    }
    if (err.name === 'SequelizeValidationError') {
      return res.status(400).json({ error: 'Validation Error', message: err.errors[0].message });
    }
    next(err);
  }
};

// PUT /attendees/:id
const updateAttendee = async (req, res, next) => {
  try {
    const attendee = await Attendee.findByPk(req.params.id);
    if (!attendee) {
      return res.status(404).json({ error: 'Not Found', message: 'Attendee not found' });
    }
    const { name, email, phone } = req.body;
    await attendee.update({ name, email, phone });
    res.json(attendee);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ error: 'Validation Error', message: 'An attendee with this email already exists' });
    }
    if (err.name === 'SequelizeValidationError') {
      return res.status(400).json({ error: 'Validation Error', message: err.errors[0].message });
    }
    next(err);
  }
};

// DELETE /attendees/:id
const deleteAttendee = async (req, res, next) => {
  try {
    const attendee = await Attendee.findByPk(req.params.id);
    if (!attendee) {
      return res.status(404).json({ error: 'Not Found', message: 'Attendee not found' });
    }
    await attendee.destroy();
    res.json({ message: 'Attendee deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllAttendees, getAttendeeById, createAttendee, updateAttendee, deleteAttendee };
