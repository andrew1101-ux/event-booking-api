const express = require('express');
const router = express.Router();
const { getAllRegistrations } = require('../controllers/registrationController');

router.get('/', getAllRegistrations);

module.exports = router;
