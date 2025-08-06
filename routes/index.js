const express = require('express');
const reqlineController = require('../controllers/reqlineController');

const router = express.Router();

router.post('/', reqlineController.processReqline);

module.exports = router;
