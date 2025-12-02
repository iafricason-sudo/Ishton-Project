import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { eventAPI, orderAPI } from '../services/api';
import { Event, TicketItem } from '../types';
import { useAuth } from '../context/AuthContext';

const EventDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [ticketQuantities, setTicketQuantities] = useState<{ [key: number]: number }>({});
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadEvent();
  }, [id]);

  const loadEvent = async () => {
    try {
      const response = await eventAPI.getEventById(Number(id));
      setEvent(response.data.event);
    } catch (error) {
      console.error('Failed to load event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (ticketTypeId: number, quantity: number) => {
    setTicketQuantities((prev) => ({
      ...prev,
      [ticketTypeId]: Math.max(0, quantity),
    }));
  };

  const handlePurchase = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    const ticketItems: TicketItem[] = Object.entries(ticketQuantities)
      .filter(([_, quantity]) => quantity > 0)
      .map(([ticketTypeId, quantity]) => ({
        ticket_type_id: Number(ticketTypeId),
        quantity,
      }));

    if (ticketItems.length === 0) {
      setError('Please select at least one ticket');
      return;
    }

    setPurchasing(true);
    setError('');

    try {
      await orderAPI.createOrder({
        event_id: Number(id),
        ticket_items: ticketItems,
        payment_method: 'mock',
      });
      alert('Purchase successful! Check your tickets in My Tickets.');
      navigate('/my-tickets');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Purchase failed');
    } finally {
      setPurchasing(false);
    }
  };

  const calculateTotal = () => {
    if (!event?.ticket_types) return 0;
    return event.ticket_types.reduce((total, ticketType) => {
      const quantity = ticketQuantities[ticketType.id] || 0;
      return total + ticketType.price * quantity;
    }, 0);
  };

  if (loading) {
    return <div style={styles.container}>Loading...</div>;
  }

  if (!event) {
    return <div style={styles.container}>Event not found</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.eventHeader}>
        {event.image_url && (
          <img src={event.image_url} alt={event.title} style={styles.headerImage} />
        )}
        <h1 style={styles.title}>{event.title}</h1>
        <div style={styles.eventInfo}>
          <p style={styles.date}>
            {new Date(event.event_date).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
          <p style={styles.location}>{event.location}</p>
        </div>
        {event.description && <p style={styles.description}>{event.description}</p>}
      </div>

      <div style={styles.ticketsSection}>
        <h2 style={styles.sectionTitle}>Select Tickets</h2>
        {error && <div style={styles.error}>{error}</div>}
        {event.ticket_types && event.ticket_types.length > 0 ? (
          <>
            {event.ticket_types.map((ticketType) => {
              const available = ticketType.quantity_total - ticketType.quantity_sold;
              return (
                <div key={ticketType.id} style={styles.ticketCard}>
                  <div style={styles.ticketInfo}>
                    <h3 style={styles.ticketName}>{ticketType.name}</h3>
                    {ticketType.description && (
                      <p style={styles.ticketDescription}>{ticketType.description}</p>
                    )}
                    <p style={styles.ticketPrice}>${ticketType.price.toFixed(2)}</p>
                    <p style={styles.ticketAvailable}>
                      {available > 0 ? `${available} available` : 'Sold out'}
                    </p>
                  </div>
                  <div style={styles.ticketActions}>
                    <button
                      onClick={() =>
                        handleQuantityChange(
                          ticketType.id,
                          (ticketQuantities[ticketType.id] || 0) - 1
                        )
                      }
                      disabled={!ticketQuantities[ticketType.id] || available === 0}
                      style={styles.quantityButton}
                    >
                      -
                    </button>
                    <span style={styles.quantity}>{ticketQuantities[ticketType.id] || 0}</span>
                    <button
                      onClick={() =>
                        handleQuantityChange(
                          ticketType.id,
                          (ticketQuantities[ticketType.id] || 0) + 1
                        )
                      }
                      disabled={available === 0}
                      style={styles.quantityButton}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
            <div style={styles.totalSection}>
              <h3 style={styles.total}>Total: ${calculateTotal().toFixed(2)}</h3>
              <button
                onClick={handlePurchase}
                disabled={purchasing || calculateTotal() === 0}
                style={styles.purchaseButton}
              >
                {purchasing ? 'Processing...' : 'Purchase Tickets'}
              </button>
            </div>
          </>
        ) : (
          <p>No tickets available for this event.</p>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem',
  },
  eventHeader: {
    marginBottom: '2rem',
  },
  headerImage: {
    width: '100%',
    height: '400px',
    objectFit: 'cover' as const,
    borderRadius: '8px',
    marginBottom: '1rem',
  },
  title: {
    fontSize: '2.5rem',
    marginBottom: '1rem',
    color: '#2c3e50',
  },
  eventInfo: {
    marginBottom: '1rem',
  },
  date: {
    fontSize: '1.25rem',
    color: '#34495e',
    marginBottom: '0.5rem',
  },
  location: {
    fontSize: '1.1rem',
    color: '#7f8c8d',
  },
  description: {
    fontSize: '1rem',
    lineHeight: '1.6',
    color: '#2c3e50',
  },
  ticketsSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: '1.75rem',
    marginBottom: '1.5rem',
    color: '#2c3e50',
  },
  error: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
  ticketCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    border: '1px solid #ecf0f1',
    borderRadius: '8px',
    marginBottom: '1rem',
  },
  ticketInfo: {
    flex: 1,
  },
  ticketName: {
    fontSize: '1.25rem',
    marginBottom: '0.25rem',
    color: '#2c3e50',
  },
  ticketDescription: {
    color: '#7f8c8d',
    marginBottom: '0.5rem',
  },
  ticketPrice: {
    fontSize: '1.25rem',
    fontWeight: 'bold' as const,
    color: '#27ae60',
    marginBottom: '0.25rem',
  },
  ticketAvailable: {
    color: '#95a5a6',
    fontSize: '0.9rem',
  },
  ticketActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  quantityButton: {
    width: '40px',
    height: '40px',
    fontSize: '1.25rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  quantity: {
    fontSize: '1.25rem',
    fontWeight: 'bold' as const,
    minWidth: '30px',
    textAlign: 'center' as const,
  },
  totalSection: {
    marginTop: '2rem',
    paddingTop: '1rem',
    borderTop: '2px solid #ecf0f1',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  total: {
    fontSize: '1.5rem',
    color: '#2c3e50',
  },
  purchaseButton: {
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    padding: '1rem 2rem',
    borderRadius: '4px',
    fontSize: '1.1rem',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
  },
};

export default EventDetails;
