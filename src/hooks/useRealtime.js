import { useEffect } from 'react';
import { supabase } from '../config/supabase';

/**
 * General-purpose Supabase Realtime subscription hook.
 *
 * @param {string} channelName - Unique channel identifier
 * @param {string} table - Postgres table to listen on
 * @param {string} event - 'INSERT' | 'UPDATE' | 'DELETE' | '*'
 * @param {function} callback - Called with the realtime payload on each event
 */
export default function useRealtime(channelName, table, event, callback) {
  useEffect(() => {
    if (!channelName || !table || !event || !callback) return;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event,
          schema: 'public',
          table
        },
        (payload) => {
          callback(payload);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channelName, table, event]);
  // Note: callback is intentionally excluded from deps to avoid re-subscribing
  // on every render. Callers should use useCallback if they need a stable ref.
}
