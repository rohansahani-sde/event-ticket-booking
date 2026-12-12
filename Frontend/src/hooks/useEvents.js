import { useCallback, useState } from 'react';
import api from '../services/api';

/**
 * Build a clean query params object containing only non-empty filter values.
 */
function buildSearchParams(filters = {}) {
  const params = {};

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      const trimmed = typeof value === 'string' ? value.trim() : value;
      if (trimmed !== '') {
        params[key] = trimmed;
      }
    }
  });

  return params;
}

/**
 * Custom hook for fetching upcoming events with optional search filters.
 */
export function useEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEvents = useCallback(async (filters = {}) => {
    setLoading(true);
    setError('');

    try {
      const params = buildSearchParams(filters);
      const response = await api.get('/events/search', { params });
      setEvents(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || 'Unable to load events.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    events,
    loading,
    error,
    fetchEvents,
  };
}

export default useEvents;
