import { Router } from 'express';
import { body } from 'express-validator';
import {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getMyEvents,
} from '../controllers/eventController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/', getEvents);
router.get('/my-events', authenticate, authorize('host'), getMyEvents);
router.get('/:id', getEventById);

router.post(
  '/',
  authenticate,
  authorize('host'),
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('event_date').isISO8601().withMessage('Valid date is required'),
    body('location').notEmpty().withMessage('Location is required'),
  ],
  createEvent
);

router.put('/:id', authenticate, authorize('host'), updateEvent);
router.delete('/:id', authenticate, authorize('host'), deleteEvent);

export default router;
