import React, { useEffect, useState } from 'react';
import { eventAPI } from '../services/api';
import { Event, TicketType } from '../types';

const HostDashboard: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_date: '',
    location: '',
    image_url: '',
  });
  const [ticketTypes, setTicketTypes] = useState<Partial<TicketType>[]>([
    { name: '', price: 0, quantity_total: 0 },
  ]);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const response = await eventAPI.getMyEvents();
      setEvents(response.data.events);
    } catch (error) {
      console.error('Failed to load events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await eventAPI.createEvent({
        ...formData,
        ticket_types: ticketTypes.filter((tt) => tt.name && tt.price && tt.quantity_total),
      });
      setShowCreateForm(false);
      setFormData({ title: '', description: '', event_date: '', location: '', image_url: '' });
      setTicketTypes([{ name: '', price: 0, quantity_total: 0 }]);
      loadEvents();
    } catch (error) {
      console.error('Failed to create event:', error);
    }
  };

  const handlePublish = async (eventId: number) => {
    try {
      await eventAPI.updateEvent(eventId, { status: 'published' });
      loadEvents();
    } catch (error) {
      console.error('Failed to publish event:', error);
    }
  };

  const handleDelete = async (eventId: number) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await eventAPI.deleteEvent(eventId);
        loadEvents();
      } catch (error) {
        console.error('Failed to delete event:', error);
      }
    }
  };

  const addTicketType = () => {
    setTicketTypes([...ticketTypes, { name: '', price: 0, quantity_total: 0 }]);
  };

  const updateTicketType = (index: number, field: string, value: any) => {
    const updated = [...ticketTypes];
    updated[index] = { ...updated[index], [field]: value };
    setTicketTypes(updated);
  };

  if (loading) {
    return <div style={styles.container}>Loading...</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>My Events</h1>
        <button onClick={() => setShowCreateForm(true)} style={styles.createButton}>
          Create New Event
        </button>
      </div>

      {showCreateForm && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2 style={styles.modalTitle}>Create New Event</h2>
            <form onSubmit={handleCreateEvent} style={styles.form}>
              <input
                type="text"
                placeholder="Event Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                style={styles.input}
              />
              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                style={styles.textarea}
              />
              <input
                type="datetime-local"
                value={formData.event_date}
                onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                required
                style={styles.input}
              />
              <input
                type="text"
                placeholder="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
                style={styles.input}
              />
              <input
                type="text"
                placeholder="Image URL (optional)"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                style={styles.input}
              />

              <h3 style={styles.sectionTitle}>Ticket Types</h3>
              {ticketTypes.map((tt, index) => (
                <div key={index} style={styles.ticketTypeRow}>
                  <input
                    type="text"
                    placeholder="Ticket Name"
                    value={tt.name}
                    onChange={(e) => updateTicketType(index, 'name', e.target.value)}
                    style={{ ...styles.input, flex: 2 }}
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={tt.price}
                    onChange={(e) => updateTicketType(index, 'price', parseFloat(e.target.value))}
                    style={{ ...styles.input, flex: 1 }}
                  />
                  <input
                    type="number"
                    placeholder="Quantity"
                    value={tt.quantity_total}
                    onChange={(e) =>
                      updateTicketType(index, 'quantity_total', parseInt(e.target.value))
                    }
                    style={{ ...styles.input, flex: 1 }}
                  />
                </div>
              ))}
              <button type="button" onClick={addTicketType} style={styles.addButton}>
                Add Ticket Type
              </button>

              <div style={styles.modalActions}>
                <button type="submit" style={styles.submitButton}>
                  Create Event
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  style={styles.cancelButton}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={styles.eventsList}>
        {events.length === 0 ? (
          <p style={styles.noEvents}>No events yet. Create your first event!</p>
        ) : (
          events.map((event) => (
            <div key={event.id} style={styles.eventCard}>
              <div style={styles.eventInfo}>
                <h3 style={styles.eventTitle}>{event.title}</h3>
                <p style={styles.eventDate}>
                  {new Date(event.event_date).toLocaleDateString()}
                </p>
                <p style={styles.eventLocation}>{event.location}</p>
                <div style={styles.eventStats}>
                  <span style={styles.badge}>Status: {event.status}</span>
                  {event.total_orders !== undefined && (
                    <span style={styles.stat}>Orders: {event.total_orders}</span>
                  )}
                  {event.total_revenue !== undefined && (
                    <span style={styles.stat}>Revenue: ${event.total_revenue}</span>
                  )}
                </div>
              </div>
              <div style={styles.eventActions}>
                <a href={`/events/${event.id}`} style={styles.viewButton}>
                  View
                </a>
                {event.status === 'draft' && (
                  <button onClick={() => handlePublish(event.id)} style={styles.publishButton}>
                    Publish
                  </button>
                )}
                <button onClick={() => handleDelete(event.id)} style={styles.deleteButton}>
                  Delete
                </button>
              </div>
            </div>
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
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    color: '#2c3e50',
  },
  createButton: {
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
  },
  modal: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    maxWidth: '600px',
    width: '90%',
    maxHeight: '90vh',
    overflow: 'auto',
  },
  modalTitle: {
    marginBottom: '1.5rem',
    color: '#2c3e50',
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
  },
  textarea: {
    padding: '0.75rem',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '1rem',
    fontFamily: 'inherit',
  },
  sectionTitle: {
    marginTop: '1rem',
    marginBottom: '0.5rem',
    color: '#2c3e50',
  },
  ticketTypeRow: {
    display: 'flex',
    gap: '0.5rem',
  },
  addButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  modalActions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1rem',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    padding: '0.75rem',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    padding: '0.75rem',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
  },
  eventsList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '1rem',
  },
  noEvents: {
    textAlign: 'center' as const,
    color: '#7f8c8d',
    fontSize: '1.25rem',
    padding: '3rem',
  },
  eventCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: '1.5rem',
    marginBottom: '0.5rem',
    color: '#2c3e50',
  },
  eventDate: {
    color: '#7f8c8d',
    marginBottom: '0.25rem',
  },
  eventLocation: {
    color: '#95a5a6',
    marginBottom: '0.5rem',
  },
  eventStats: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
  },
  badge: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.875rem',
  },
  stat: {
    color: '#7f8c8d',
    fontSize: '0.875rem',
  },
  eventActions: {
    display: 'flex',
    gap: '0.5rem',
  },
  viewButton: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    textDecoration: 'none',
    display: 'inline-block',
  },
  publishButton: {
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
  },
};

export default HostDashboard;
