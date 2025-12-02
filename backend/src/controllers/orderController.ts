import { Request, Response } from 'express';
import pool from '../config/database';
import { Order, Ticket } from '../models/types';
import { AuthRequest } from '../middleware/auth';
import crypto from 'crypto';

const generateTicketCode = (): string => {
  return crypto.randomBytes(16).toString('hex').toUpperCase();
};

export const createOrder = async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).user?.id;
  const { event_id, ticket_items, payment_method = 'mock' } = req.body;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    let totalAmount = 0;
    const ticketTypesToUpdate: Array<{ id: number; quantity: number }> = [];

    for (const item of ticket_items) {
      const ticketTypeResult = await client.query(
        'SELECT * FROM ticket_types WHERE id = $1 AND event_id = $2',
        [item.ticket_type_id, event_id]
      );

      if (ticketTypeResult.rows.length === 0) {
        throw new Error('Invalid ticket type');
      }

      const ticketType = ticketTypeResult.rows[0];
      const availableQuantity = ticketType.quantity_total - ticketType.quantity_sold;

      if (availableQuantity < item.quantity) {
        throw new Error(`Not enough tickets available for ${ticketType.name}`);
      }

      totalAmount += parseFloat(ticketType.price) * item.quantity;
      ticketTypesToUpdate.push({
        id: item.ticket_type_id,
        quantity: item.quantity,
      });
    }

    const orderResult = await client.query<Order>(
      `INSERT INTO orders (user_id, event_id, total_amount, status, payment_method)
       VALUES ($1, $2, $3, 'completed', $4)
       RETURNING *`,
      [userId, event_id, totalAmount, payment_method]
    );

    const order = orderResult.rows[0];

    for (const item of ticket_items) {
      for (let i = 0; i < item.quantity; i++) {
        const ticketCode = generateTicketCode();
        await client.query(
          `INSERT INTO tickets (order_id, ticket_type_id, user_id, ticket_code)
           VALUES ($1, $2, $3, $4)`,
          [order.id, item.ticket_type_id, userId, ticketCode]
        );
      }
    }

    for (const update of ticketTypesToUpdate) {
      await client.query(
        'UPDATE ticket_types SET quantity_sold = quantity_sold + $1 WHERE id = $2',
        [update.quantity, update.id]
      );
    }

    await client.query('COMMIT');

    const ticketsResult = await pool.query<Ticket>(
      'SELECT * FROM tickets WHERE order_id = $1',
      [order.id]
    );

    res.status(201).json({
      message: 'Order created successfully',
      order: {
        ...order,
        tickets: ticketsResult.rows,
      },
    });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Create order error:', error);
    res.status(400).json({ error: error.message || 'Internal server error' });
  } finally {
    client.release();
  }
};

export const getMyOrders = async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).user?.id;

  try {
    const result = await pool.query(
      `SELECT o.*, e.title as event_title, e.event_date, e.location,
       (SELECT json_agg(t.*) FROM tickets t WHERE t.order_id = o.id) as tickets
       FROM orders o
       JOIN events e ON o.event_id = e.id
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC`,
      [userId]
    );

    res.json({ orders: result.rows });
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getOrderById = async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).user?.id;
  const { id } = req.params;

  try {
    const orderResult = await pool.query<Order>(
      `SELECT o.*, e.title as event_title, e.event_date, e.location, e.description
       FROM orders o
       JOIN events e ON o.event_id = e.id
       WHERE o.id = $1 AND o.user_id = $2`,
      [id, userId]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const ticketsResult = await pool.query(
      `SELECT t.*, tt.name as ticket_type_name, tt.price
       FROM tickets t
       JOIN ticket_types tt ON t.ticket_type_id = tt.id
       WHERE t.order_id = $1`,
      [id]
    );

    res.json({
      order: {
        ...orderResult.rows[0],
        tickets: ticketsResult.rows,
      },
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyTickets = async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).user?.id;

  try {
    const result = await pool.query(
      `SELECT t.*, tt.name as ticket_type_name, tt.price,
       e.title as event_title, e.event_date, e.location, e.image_url,
       o.created_at as purchase_date
       FROM tickets t
       JOIN ticket_types tt ON t.ticket_type_id = tt.id
       JOIN orders o ON t.order_id = o.id
       JOIN events e ON tt.event_id = e.id
       WHERE t.user_id = $1
       ORDER BY e.event_date DESC`,
      [userId]
    );

    res.json({ tickets: result.rows });
  } catch (error) {
    console.error('Get my tickets error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getEventOrders = async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).user?.id;
  const { eventId } = req.params;

  try {
    const eventCheck = await pool.query(
      'SELECT host_id FROM events WHERE id = $1',
      [eventId]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (eventCheck.rows[0].host_id !== userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const result = await pool.query(
      `SELECT o.*, u.full_name as buyer_name, u.email as buyer_email,
       (SELECT COUNT(*)::int FROM tickets t WHERE t.order_id = o.id) as ticket_count
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.event_id = $1
       ORDER BY o.created_at DESC`,
      [eventId]
    );

    res.json({ orders: result.rows });
  } catch (error) {
    console.error('Get event orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
