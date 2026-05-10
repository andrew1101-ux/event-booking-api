const express = require('express');
const router = express.Router();
const { getAllAttendees, getAttendeeById, createAttendee, updateAttendee, deleteAttendee } = require('../controllers/attendeeController');
const { registerForEvent, unregisterFromEvent } = require('../controllers/registrationController');

router.get('/', getAllAttendees);
router.get('/:id', getAttendeeById);
router.post('/', createAttendee);
router.put('/:id', updateAttendee);
router.delete('/:id', deleteAttendee);

// Relationship endpoints — register / unregister
router.post('/:attendeeId/register/:eventId', registerForEvent);
router.delete('/:attendeeId/unregister/:eventId', unregisterFromEvent);

module.exports = router;
