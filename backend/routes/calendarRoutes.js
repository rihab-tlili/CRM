const express = require('express');
const auth = require('../middlewares/auth');
const Event = require('../models/Event');
const pool = require('../config/db');

const router = express.Router();
const eventModel = new Event(pool);

// Create a new event
router.post('/', auth, async (req, res) => {
  try {
    const event = await eventModel.createEvent({
      ...req.body,
      userId: req.user.id
    });
    res.status(201).json(event);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: 'Error creating event' });
  }
});

// Get all events for a user
router.get('/', auth, async (req, res) => {
  try {
    const events = await eventModel.getEventsByUser(req.user.id);
    res.json(events);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update an event
router.patch('/:id', auth, async (req, res) => {
  try {
    const event = await eventModel.updateEvent(
      req.params.id,
      req.body,
      req.user.id
    );
    
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: 'Error updating event' });
  }
});

// Delete an event
router.delete('/:id', auth, async (req, res) => {
  try {
    const success = await eventModel.deleteEvent(req.params.id, req.user.id);
    
    if (!success) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ message: 'Event deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;