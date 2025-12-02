import React, { useEffect, useState } from 'react';
import { orderAPI } from '../services/api';
import { Ticket } from '../types';

const MyTickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      const response = await orderAPI.getMyTickets();
      setTickets(response.data.tickets);
    } catch (error) {
      console.error('Failed to load tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={styles.container}>Loading...</div>;
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>My Tickets</h1>
      {tickets.length === 0 ? (
        <p style={styles.noTickets}>You haven't purchased any tickets yet.</p>
      ) : (
        <div style={styles.ticketsList}>
          {tickets.map((ticket) => (
            <div key={ticket.id} style={styles.ticketCard}>
              <div style={styles.ticketContent}>
                <h3 style={styles.eventTitle}>{ticket.event_title}</h3>
                <p style={styles.ticketType}>{ticket.ticket_type_name}</p>
                <p style={styles.eventDate}>
                  {ticket.event_date &&
                    new Date(ticket.event_date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                </p>
                <p style={styles.eventLocation}>{ticket.location}</p>
                <div style={styles.ticketCode}>
                  <span style={styles.codeLabel}>Ticket Code:</span>
                  <span style={styles.code}>{ticket.ticket_code}</span>
                </div>
                <div style={styles.ticketFooter}>
                  <span style={styles.price}>
                    ${ticket.price ? ticket.price.toFixed(2) : '0.00'}
                  </span>
                  <span
                    style={{
                      ...styles.status,
                      backgroundColor:
                        ticket.status === 'valid'
                          ? '#27ae60'
                          : ticket.status === 'used'
                          ? '#95a5a6'
                          : '#e74c3c',
                    }}
                  >
                    {ticket.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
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
  noTickets: {
    textAlign: 'center' as const,
    color: '#7f8c8d',
    fontSize: '1.25rem',
    padding: '3rem',
  },
  ticketsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '1.5rem',
  },
  ticketCard: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    overflow: 'hidden',
    border: '2px solid #3498db',
  },
  ticketContent: {
    padding: '1.5rem',
  },
  eventTitle: {
    fontSize: '1.5rem',
    marginBottom: '0.5rem',
    color: '#2c3e50',
  },
  ticketType: {
    fontSize: '1.1rem',
    color: '#34495e',
    marginBottom: '1rem',
    fontWeight: 'bold' as const,
  },
  eventDate: {
    color: '#7f8c8d',
    marginBottom: '0.5rem',
  },
  eventLocation: {
    color: '#95a5a6',
    marginBottom: '1rem',
  },
  ticketCode: {
    backgroundColor: '#ecf0f1',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    textAlign: 'center' as const,
  },
  codeLabel: {
    display: 'block',
    fontSize: '0.875rem',
    color: '#7f8c8d',
    marginBottom: '0.5rem',
  },
  code: {
    display: 'block',
    fontSize: '1.25rem',
    fontWeight: 'bold' as const,
    color: '#2c3e50',
    fontFamily: 'monospace',
  },
  ticketFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: '1.25rem',
    fontWeight: 'bold' as const,
    color: '#27ae60',
  },
  status: {
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.875rem',
    fontWeight: 'bold' as const,
  },
};

export default MyTickets;
