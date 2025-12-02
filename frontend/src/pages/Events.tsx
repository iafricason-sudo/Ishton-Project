import React, { useEffect, useState } from 'react';
import { eventAPI } from '../services/api';
import { Event } from '../types';

const Events: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await eventAPI.getEvents({ status: 'published' });
      setEvents(response.data.events);
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={styles.container}>Loading...</div>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Upcoming Events</h1>
      <div style={styles.grid}>
        {events.length === 0 ? (
          <p style={styles.noEvents}>No events available at the moment.</p>
        ) : (
          events.map((event) => (
            <a
              key={event.id}
              href={`/events/${event.id}`}
              style={styles.card}
            >
              {event.image_url && (
                <img src={event.image_url} alt={event.title} style={styles.image} />
              )}
              <div style={styles.cardContent}>
                <h3 style={styles.eventTitle}>{event.title}</h3>
                <p style={styles.eventDate}>
                  {new Date(event.event_date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
                <p style={styles.eventLocation}>{event.location}</p>
                {event.ticket_types && event.ticket_types.length > 0 && (
                  <p style={styles.eventPrice}>
                    From ${Math.min(...event.ticket_types.map((t) => t.price)).toFixed(2)}
                  </p>
                )}
              </div>
            </a>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  title: {
    fontSize: '2rem',
    marginBottom: '2rem',
    color: '#2c3e50',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1.5rem',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    overflow: 'hidden',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.2s',
    cursor: 'pointer',
  },
  image: {
    width: '100%',
    height: '200px',
    objectFit: 'cover' as const,
  },
  cardContent: {
    padding: '1rem',
  },
  eventTitle: {
    fontSize: '1.25rem',
    marginBottom: '0.5rem',
    color: '#2c3e50',
  },
  eventDate: {
    color: '#7f8c8d',
    marginBottom: '0.5rem',
  },
  eventLocation: {
    color: '#95a5a6',
    marginBottom: '0.5rem',
  },
  eventPrice: {
    fontSize: '1.25rem',
    fontWeight: 'bold' as const,
    color: '#27ae60',
  },
  noEvents: {
    textAlign: 'center' as const,
    color: '#7f8c8d',
    fontSize: '1.25rem',
    padding: '3rem',
  },
};

export default Events;
