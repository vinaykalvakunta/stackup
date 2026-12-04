import { useState, useEffect, useCallback } from 'react';
import { supabase, getLeaderboard } from '../config/supabase';

/**
 * Hook to load and subscribe to leaderboard updates.
 * Returns:
 *  - leaderboard: array of { id, full_name, college_name, team_name, total_score, answers_submitted }
 *  - loading: boolean
 *  - refetch: function to manually refresh the leaderboard
 */
export default function useLeaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    try {
      const data = await getLeaderboard();
      setLeaderboard(data || []);
    } catch (err) {
      console.error('useLeaderboard: failed to fetch leaderboard', err);
    }
  }, []);

  useEffect(() => {
    // Initial load
    async function initialLoad() {
      setLoading(true);
      await refetch();
      setLoading(false);
    }

    initialLoad();

    // Subscribe to answers INSERT events — refetch on each new answer
    const channel = supabase
      .channel('leaderboard_answers_listener')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'answers'
        },
        () => {
          refetch();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  return { leaderboard, loading, refetch };
}
