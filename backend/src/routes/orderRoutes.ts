import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  getMyTickets,
  getEventOrders,
} from '../controllers/orderController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.post(
  '/',
  authenticate,
  [
    body('event_id').isInt().withMessage('Event ID is required'),
    body('ticket_items').isArray({ min: 1 }).withMessage('At least one ticket item is required'),
  ],
  createOrder
);

router.get('/my-orders', authenticate, getMyOrders);
router.get('/my-tickets', authenticate, getMyTickets);
router.get('/event/:eventId', authenticate, authorize('host'), getEventOrders);
router.get('/:id', authenticate, getOrderById);

export default router;
