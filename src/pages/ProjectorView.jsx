import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import useQuizState from '../hooks/useQuizState';
import useLeaderboard from '../hooks/useLeaderboard';
import Timer from '../components/Timer';
import Leaderboard from '../components/Leaderboard';
import QRCodeDisplay from '../components/QRCodeDisplay';
import WinnersPodium from '../components/WinnersPodium';
import { getQuestionById, getCorrectAnswer } from '../config/supabase';
import { getTopThree } from '../utils/scoring';

export default function ProjectorView() {
  const { quizState, loading } = useQuizState();
  const { leaderboard } = useLeaderboard();
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionLoading, setQuestionLoading] = useState(false);
  const [correctOptionIndex, setCorrectOptionIndex] = useState(null);

  useEffect(() => {
    if (quizState?.current_question_id) {
      loadQuestion(quizState.current_question_id);
    } else {
      setCurrentQuestion(null);
      setCorrectOptionIndex(null);
    }
  }, [quizState?.current_question_id]);

  // Fetch the correct answer when the host moves to answer_reveal phase.
  // The RPC only returns the value in that phase, so participants cannot
  // pre-fetch it during question_active.
  useEffect(() => {
    if (quizState?.phase === 'answer_reveal' && quizState?.current_question_id) {
      getCorrectAnswer(quizState.current_question_id)
        .then(index => setCorrectOptionIndex(index))
        .catch(err => console.error('Failed to fetch correct answer:', err));
    } else {
      setCorrectOptionIndex(null);
    }
  }, [quizState?.phase, quizState?.current_question_id]);

  async function loadQuestion(id) {
    setQuestionLoading(true);
    try {
      const question = await getQuestionById(id);
      setCurrentQuestion(question);
    } catch (error) {
      console.error('Failed to load question:', error);
    } finally {
      setQuestionLoading(false);
    }
  }

  const phase = quizState?.phase || 'lobby';

  const phaseVariants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.05 }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-quiz-dark to-purple-900 flex items-center justify-center">
        <div className="text-white text-3xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-quiz-dark to-purple-900 overflow-hidden">
      <AnimatePresence mode="wait">
        {/* LOBBY PHASE */}
        {phase === 'lobby' && (
          <motion.div
            key="lobby"
            variants={phaseVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.4 }}
            className="min-h-screen flex flex-col items-center justify-center p-8"
          >
            <div className="text-center">
              <div className="text-7xl font-bold mb-6 bg-gradient-to-r from-quiz-purple-400 to-quiz-pink bg-clip-text text-transparent animate-pulse">
                STACKUP 2026
              </div>
              <div className="text-4xl font-bold text-white mb-4">Meme Quiz</div>
              <div className="text-2xl text-quiz-purple-400 mt-4">Waiting to start...</div>
              <div className="mt-8 text-white/60 text-lg">Get ready for the ultimate meme battle!</div>
            </div>
          </motion.div>
        )}

        {/* QUESTION ACTIVE PHASE */}
        {phase === 'question_active' && currentQuestion && (
          <motion.div
            key={`question-${currentQuestion.id}`}
            variants={phaseVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.4 }}
            className="min-h-screen flex flex-col p-8"
          >
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <div className="text-quiz-purple-400 text-xl font-semibold mb-2">
                  {currentQuestion.is_bonus ? '🌟 BONUS QUESTION' : 'Question'}
                </div>
                <h2 className="text-5xl font-bold text-white leading-tight">
                  {currentQuestion.question_text}
                </h2>
              </div>
              <div className="ml-8">
                <Timer
                  endsAt={quizState.timer_ends_at}
                  onExpire={() => {}}
                />
              </div>
            </div>

            <div className="flex gap-8 flex-1">
              {/* Meme Image */}
              {currentQuestion.meme_image_url && (
                <div className="flex-1 flex items-center justify-center">
                  <img
                    src={currentQuestion.meme_image_url}
                    alt="Meme"
                    className="max-h-96 rounded-2xl shadow-2xl object-contain"
                  />
                </div>
              )}

              {/* QR Code */}
              <div className="flex flex-col items-center justify-center gap-4">
                {currentQuestion.join_token && (
                  <QRCodeDisplay joinToken={currentQuestion.join_token} />
                )}
                <div className="text-white/70 text-center">
                  <div className="text-lg font-bold">Scan to Answer!</div>
                </div>
              </div>
            </div>

            {/* Answer count indicator */}
            <div className="mt-4 text-center text-white/60 text-xl">
              Answers received: {(() => {
                try {
                  const counts = typeof quizState.answer_counts === 'string'
                    ? JSON.parse(quizState.answer_counts)
                    : (quizState.answer_counts || {});
                  return Object.values(counts).reduce((sum, v) => sum + v, 0);
                } catch { return 0; }
              })()}
            </div>

            {/* Answer Options Display */}
            {currentQuestion.options && (
              <div className="mt-6 grid grid-cols-2 gap-4">
                {currentQuestion.options.map((option, i) => {
                  const colors = ['bg-purple-500', 'bg-pink-500', 'bg-cyan-500', 'bg-orange-500'];
                  const letters = ['A', 'B', 'C', 'D'];
                  return (
                    <div key={i} className={`${colors[i]} rounded-xl p-4 text-white font-bold text-xl flex items-center gap-3`}>
                      <span className="bg-white/20 rounded-lg w-10 h-10 flex items-center justify-center font-black">
                        {letters[i]}
                      </span>
                      {option}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* ANSWER REVEAL PHASE */}
        {phase === 'answer_reveal' && currentQuestion && (
          <motion.div
            key={`reveal-${currentQuestion.id}`}
            variants={phaseVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.4 }}
            className="min-h-screen flex flex-col p-8"
          >
            <div className="text-center mb-6">
              <div className="text-4xl font-bold text-quiz-pink mb-2">Answer Revealed!</div>
              <h2 className="text-5xl font-bold text-white">{currentQuestion.question_text}</h2>
            </div>

            {currentQuestion.meme_image_url && (
              <div className="flex justify-center mb-6">
                <img
                  src={currentQuestion.meme_image_url}
                  alt="Meme"
                  className="max-h-96 rounded-2xl shadow-2xl object-contain"
                />
              </div>
            )}

            {currentQuestion.options && (
              <div className="grid grid-cols-2 gap-4">
                {currentQuestion.options.map((option, i) => {
                  const colors = ['bg-purple-500', 'bg-pink-500', 'bg-cyan-500', 'bg-orange-500'];
                  const letters = ['A', 'B', 'C', 'D'];
                  const isCorrect = correctOptionIndex === i;
                  return (
                    <div
                      key={i}
                      className={`${colors[i]} rounded-xl p-4 text-white font-bold text-xl flex items-center gap-3 transition-all duration-500 ${
                        isCorrect ? 'ring-4 ring-green-400 shadow-[0_0_30px_rgba(74,222,128,0.6)]' : 'opacity-50'
                      }`}
                    >
                      <span className="bg-white/20 rounded-lg w-10 h-10 flex items-center justify-center font-black">
                        {letters[i]}
                      </span>
                      {option}
                      {isCorrect && <span className="ml-auto text-green-300 text-2xl">✓</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* LEADERBOARD PHASE */}
        {phase === 'leaderboard' && (
          <motion.div
            key="leaderboard"
            variants={phaseVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.4 }}
            className="min-h-screen flex flex-col items-center justify-center p-8"
          >
            <h2 className="text-7xl font-black text-center mb-8 bg-gradient-to-r from-quiz-purple-400 to-quiz-pink bg-clip-text text-transparent">
              Leaderboard
            </h2>
            <div className="w-full max-w-3xl">
              <Leaderboard leaderboard={leaderboard} limit={10} />
            </div>
          </motion.div>
        )}

        {/* FINISHED PHASE */}
        {phase === 'finished' && (
          <motion.div
            key="finished"
            variants={phaseVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.4 }}
            className="min-h-screen flex flex-col items-center justify-center p-8"
          >
            <WinnersPodium topThree={getTopThree(leaderboard)} />
          </motion.div>
        )}

        {/* LOADING QUESTION */}
        {(phase === 'question_active' || phase === 'answer_reveal') && questionLoading && (
          <motion.div
            key="loading-question"
            variants={phaseVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.4 }}
            className="min-h-screen flex items-center justify-center"
          >
            <div className="text-white text-3xl">Loading question...</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
