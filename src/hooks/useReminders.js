import { useState, useEffect, useCallback } from 'react';
import * as remindersApi from '../api/reminders.api';

export function useReminders() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReminders = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await remindersApi.getToday();
      setReminders(data?.data || data || []);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch reminders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReminders();
    const interval = setInterval(fetchReminders, 60000);
    return () => clearInterval(interval);
  }, [fetchReminders]);

  const markTaken = useCallback(async (id) => {
    await remindersApi.markTaken(id);
    fetchReminders();
  }, [fetchReminders]);

  const markSkipped = useCallback(async (id) => {
    await remindersApi.markSkipped(id);
    fetchReminders();
  }, [fetchReminders]);

  return { reminders, loading, error, markTaken, markSkipped, refresh: fetchReminders };
}

export default useReminders;
