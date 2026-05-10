const express = require('express');
const router = express.Router();
const { getAllEvents, getEventById, createEvent, updateEvent, deleteEvent } = require('../controllers/eventController');
const { getEventAttendees } = require('../controllers/registrationController');

router.get('/', getAllEvents);
router.get('/:id', getEventById);
router.post('/', createEvent);
router.put('/:id', updateEvent);
router.delete('/:id', deleteEvent);

// Relationship endpoint — list all confirmed attendees of an event
router.get('/:eventId/attendees', getEventAttendees);

module.exports = router;
