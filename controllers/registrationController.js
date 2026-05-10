const { Registration, Attendee, Event } = require('../models');

// GET /registrations — list all registration records
const getAllRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.findAll({
      include: [
        { model: Attendee, attributes: ['id', 'name', 'email'] },
        { model: Event, attributes: ['id', 'title', 'eventDate', 'category'] },
      ],
    });
    res.json(registrations);
  } catch (err) {
    next(err);
  }
};

// POST /attendees/:attendeeId/register/:eventId — register for an event
const registerForEvent = async (req, res, next) => {
  try {
    const { attendeeId, eventId } = req.params;

    const attendee = await Attendee.findByPk(attendeeId);
    if (!attendee) {
      return res.status(404).json({ error: 'Not Found', message: 'Attendee not found' });
    }

    const event = await Event.findByPk(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Not Found', message: 'Event not found' });
    }

    // Check if already registered (confirmed)
    const existing = await Registration.findOne({
      where: { attendeeId, eventId, status: 'confirmed' },
    });
    if (existing) {
      return res.status(400).json({ error: 'Conflict', message: 'Attendee is already registered for this event' });
    }

    // Check available slots
    const confirmedCount = await Registration.count({ where: { eventId, status: 'confirmed' } });
    if (confirmedCount >= event.maxSlots) {
      return res.status(400).json({ error: 'Unavailable', message: 'No slots available for this event' });
    }

    const registration = await Registration.create({ attendeeId, eventId, registeredAt: new Date() });
    const result = await Registration.findByPk(registration.id, {
      include: [
        { model: Attendee, attributes: ['id', 'name', 'email'] },
        { model: Event, attributes: ['id', 'title', 'eventDate', 'ticketPrice'] },
      ],
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

// DELETE /attendees/:attendeeId/unregister/:eventId — cancel registration
const unregisterFromEvent = async (req, res, next) => {
  try {
    const { attendeeId, eventId } = req.params;

    const registration = await Registration.findOne({
      where: { attendeeId, eventId, status: 'confirmed' },
    });
    if (!registration) {
      return res.status(404).json({ error: 'Not Found', message: 'No active registration found for this attendee and event' });
    }

    await registration.update({ status: 'cancelled' });
    res.json({ message: 'Registration cancelled successfully', registrationId: registration.id });
  } catch (err) {
    next(err);
  }
};

// GET /events/:eventId/attendees — list all confirmed attendees of an event
const getEventAttendees = async (req, res, next) => {
  try {
    const event = await Event.findByPk(req.params.eventId);
    if (!event) {
      return res.status(404).json({ error: 'Not Found', message: 'Event not found' });
    }

    const registrations = await Registration.findAll({
      where: { eventId: req.params.eventId, status: 'confirmed' },
      include: [{ model: Attendee, attributes: ['id', 'name', 'email', 'phone'] }],
    });

    const confirmedCount = registrations.length;
    const availableSlots = event.maxSlots - confirmedCount;

    res.json({
      event: { id: event.id, title: event.title, eventDate: event.eventDate, maxSlots: event.maxSlots },
      confirmedCount,
      availableSlots,
      attendees: registrations,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllRegistrations, registerForEvent, unregisterFromEvent, getEventAttendees };
