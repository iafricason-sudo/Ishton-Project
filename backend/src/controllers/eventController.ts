import { Request, Response } from 'express';
import pool from '../config/database';
import { Event, TicketType } from '../models/types';
import { AuthRequest } from '../middleware/auth';

export const createEvent = async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).user?.id;
  const { title, description, event_date, location, image_url, ticket_types } = req.body;

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const eventResult = await client.query<Event>(
      `INSERT INTO events (host_id, title, description, event_date, location, image_url, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'draft')
       RETURNING *`,
      [userId, title, description, event_date, location, image_url]
    );

    const event = eventResult.rows[0];

    if (ticket_types && ticket_types.length > 0) {
      for (const ticketType of ticket_types) {
        await client.query(
          `INSERT INTO ticket_types (event_id, name, description, price, quantity_total)
           VALUES ($1, $2, $3, $4, $5)`,
          [event.id, ticketType.name, ticketType.description, ticketType.price, ticketType.quantity_total]
        );
      }
    }

    await client.query('COMMIT');

    const ticketTypesResult = await pool.query<TicketType>(
      'SELECT * FROM ticket_types WHERE event_id = $1',
      [event.id]
    );

    res.status(201).json({
      message: 'Event created successfully',
      event: {
        ...event,
        ticket_types: ticketTypesResult.rows,
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
};

export const getEvents = async (req: Request, res: Response) => {
  const { status, host_id } = req.query;

  try {
    let query = `
      SELECT e.*, u.full_name as host_name,
      (SELECT json_agg(tt.*) FROM ticket_types tt WHERE tt.event_id = e.id) as ticket_types
      FROM events e
      JOIN users u ON e.host_id = u.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (status) {
      params.push(status);
      query += ` AND e.status = $${params.length}`;
    }

    if (host_id) {
      params.push(host_id);
      query += ` AND e.host_id = $${params.length}`;
    }

    query += ' ORDER BY e.event_date ASC';

    const result = await pool.query(query, params);

    res.json({ events: result.rows });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getEventById = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const eventResult = await pool.query<Event>(
      `SELECT e.*, u.full_name as host_name, u.email as host_email
       FROM events e
       JOIN users u ON e.host_id = u.id
       WHERE e.id = $1`,
      [id]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const ticketTypesResult = await pool.query<TicketType>(
      'SELECT * FROM ticket_types WHERE event_id = $1',
      [id]
    );

    res.json({
      event: {
        ...eventResult.rows[0],
        ticket_types: ticketTypesResult.rows,
      },
    });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).user?.id;
  const { id } = req.params;
  const { title, description, event_date, location, image_url, status } = req.body;

  try {
    const eventCheck = await pool.query(
      'SELECT host_id FROM events WHERE id = $1',
      [id]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (eventCheck.rows[0].host_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to update this event' });
    }

    const result = await pool.query<Event>(
      `UPDATE events
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           event_date = COALESCE($3, event_date),
           location = COALESCE($4, location),
           image_url = COALESCE($5, image_url),
           status = COALESCE($6, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [title, description, event_date, location, image_url, status, id]
    );

    res.json({
      message: 'Event updated successfully',
      event: result.rows[0],
    });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).user?.id;
  const { id } = req.params;

  try {
    const eventCheck = await pool.query(
      'SELECT host_id FROM events WHERE id = $1',
      [id]
    );

    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (eventCheck.rows[0].host_id !== userId) {
      return res.status(403).json({ error: 'Not authorized to delete this event' });
    }

    await pool.query('DELETE FROM events WHERE id = $1', [id]);

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getMyEvents = async (req: Request, res: Response) => {
  const userId = (req as AuthRequest).user?.id;

  try {
    const result = await pool.query(
      `SELECT e.*,
       (SELECT json_agg(tt.*) FROM ticket_types tt WHERE tt.event_id = e.id) as ticket_types,
       (SELECT COUNT(*)::int FROM orders o WHERE o.event_id = e.id AND o.status = 'completed') as total_orders,
       (SELECT COALESCE(SUM(o.total_amount), 0) FROM orders o WHERE o.event_id = e.id AND o.status = 'completed') as total_revenue
       FROM events e
       WHERE e.host_id = $1
       ORDER BY e.created_at DESC`,
      [userId]
    );

    res.json({ events: result.rows });
  } catch (error) {
    console.error('Get my events error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
