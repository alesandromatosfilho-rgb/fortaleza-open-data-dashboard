const express = require('express');
const DataPoint = require('../models/DataPoint');

const router = express.Router();

router.get('/data', (req, res, next) => {
  try {
    res.json(DataPoint.findAll(req.query));
  } catch (error) {
    next(error);
  }
});

router.get('/data/options', (req, res, next) => {
  try {
    res.json(DataPoint.getOptions());
  } catch (error) {
    next(error);
  }
});

router.get('/data/summary', (req, res, next) => {
  try {
    res.json(DataPoint.getSummary(req.query));
  } catch (error) {
    next(error);
  }
});

router.post('/data', (req, res, next) => {
  try {
    const created = DataPoint.create(req.body);
    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
