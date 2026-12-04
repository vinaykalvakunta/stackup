import { useState, useEffect } from 'react';
import { supabase, getQuizState, updateQuizState } from '../config/supabase';

/**
 * Hook to subscribe to quiz_state real-time changes and provide control functions.
 * Returns:
 *  - quizState: current state object
 *  - loading: boolean
 *  - error: error object if any
 *  - updatePhase: (phase, extraFields) => updates quiz state
 *  - startQuestion: (questionId, timeLimitSeconds) => starts a question
 *  - revealAnswer: () => reveals the answer
 *  - showLeaderboard: () => shows leaderboard
 *  - endQuiz: () => ends the quiz
 *  - resetQuiz: () => resets to lobby
 */
export default function useQuizState() {
  const [quizState, setQuizState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Initial fetch
    async function fetchInitialState() {
      try {
        const state = await getQuizState();
        setQuizState(state);
        setLoading(false);
      } catch (err) {
        // If no row exists, seed it and retry
        if (err?.code === 'PGRST116' || err?.message?.includes('JSON')) {
          try {
            const { error: insertErr } = await supabase
              .from('quiz_state')
              .upsert({ id: 1, phase: 'lobby' });
            if (!insertErr) {
              const state = await getQuizState();
              setQuizState(state);
              setLoading(false);
              return;
            }
          } catch (e) {
            // fall through to setError
          }
        }
        setError(err);
        setLoading(false);
      }
    }

    fetchInitialState();

    // Subscribe to real-time updates
    const channel = supabase
      .channel('quiz_state_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'quiz_state'
        },
        (payload) => {
          setQuizState(payload.new);
        }
      )
      .subscribe();

    // Cleanup
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Control functions

  /**
   * Update quiz phase with optional extra fields.
   */
  const updatePhase = async (phase, extraFields = {}) => {
    try {
      await updateQuizState({ phase, ...extraFields });
    } catch (err) {
      setError(err);
      throw err;
    }
  };

  /**
   * Start a question with timer.
   */
  const startQuestion = async (questionId, timeLimitSeconds) => {
    try {
      const timerEndsAt = new Date(Date.now() + timeLimitSeconds * 1000).toISOString();
      await updateQuizState({
        phase: 'question_active',
        current_question_id: questionId,
        timer_ends_at: timerEndsAt,
        answer_counts: '{}'
      });
    } catch (err) {
      setError(err);
      throw err;
    }
  };

  /**
   * Reveal the answer for the current question.
   */
  const revealAnswer = async () => {
    try {
      await updateQuizState({ phase: 'answer_reveal' });
    } catch (err) {
      setError(err);
      throw err;
    }
  };

  /**
   * Show the leaderboard screen.
   */
  const showLeaderboard = async () => {
    try {
      await updateQuizState({ phase: 'leaderboard' });
    } catch (err) {
      setError(err);
      throw err;
    }
  };

  /**
   * End the quiz.
   */
  const endQuiz = async () => {
    try {
      await updateQuizState({ phase: 'finished' });
    } catch (err) {
      setError(err);
      throw err;
    }
  };

  /**
   * Reset quiz to lobby state.
   */
  const resetQuiz = async () => {
    try {
      await updateQuizState({
        phase: 'lobby',
        current_question_id: null,
        timer_ends_at: null,
        answer_counts: '{}'
      });
    } catch (err) {
      setError(err);
      throw err;
    }
  };

  return {
    quizState,
    loading,
    error,
    updatePhase,
    startQuestion,
    revealAnswer,
    showLeaderboard,
    endQuiz,
    resetQuiz
  };
}
