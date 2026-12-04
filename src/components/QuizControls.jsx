import { useState } from 'react';
import { Play, Eye, Trophy, RotateCcw } from 'lucide-react';
import Timer from './Timer';

export default function QuizControls({
  quizState,
  questions = [],
  onStartQuestion,
  onRevealAnswer,
  onShowLeaderboard,
  onEndQuiz,
  onResetQuiz,
}) {
  const [selectedQuestionId, setSelectedQuestionId] = useState('');
  const phase = quizState?.phase || 'lobby';

  const currentQuestion = questions.find((q) => q.id === quizState?.current_question_id);

  const handleStartQuestion = () => {
    if (!selectedQuestionId) return;
    const question = questions.find((q) => q.id === selectedQuestionId);
    if (question && onStartQuestion) {
      onStartQuestion(selectedQuestionId);
      setSelectedQuestionId('');
    }
  };

  return (
    <div className="bg-[#1a1a24] rounded-xl p-6 border border-quiz-purple-500/50">
      <h3 className="text-xl font-bold text-white mb-4">Quiz Controls</h3>

      {/* Lobby Phase */}
      {phase === 'lobby' && (
        <div className="space-y-4">
          <p className="text-gray-400 text-sm">Select a question to start:</p>
          <select
            value={selectedQuestionId}
            onChange={(e) => setSelectedQuestionId(e.target.value)}
            className="w-full bg-quiz-dark text-white border border-gray-600 focus:border-quiz-purple-500 rounded-lg px-3 py-2 outline-none"
          >
            <option value="">— Select Question —</option>
            {questions.map((q) => (
              <option key={q.id} value={q.id}>
                Q{q.question_order}: {q.question_text.substring(0, 50)}
                {q.question_text.length > 50 ? '...' : ''}
              </option>
            ))}
          </select>
          <button
            onClick={handleStartQuestion}
            disabled={!selectedQuestionId}
            className="w-full bg-gradient-to-r from-quiz-purple-600 to-quiz-pink text-white px-8 py-4 rounded-full font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-5 h-5" />
            Start Question
          </button>
        </div>
      )}

      {/* Question Active Phase */}
      {phase === 'question_active' && (
        <div className="space-y-4">
          {currentQuestion && (
            <div className="text-center mb-4">
              <p className="text-gray-400 text-sm mb-2">Current Question:</p>
              <p className="text-white font-medium">
                Q{currentQuestion.question_order}: {currentQuestion.question_text}
              </p>
            </div>
          )}
          <div className="flex justify-center mb-4">
            <Timer endsAt={quizState?.timer_ends_at} onExpire={onRevealAnswer} />
          </div>
          <button
            onClick={onRevealAnswer}
            className="w-full bg-gradient-to-r from-quiz-purple-600 to-quiz-pink text-white px-8 py-4 rounded-full font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all"
          >
            <Eye className="w-5 h-5" />
            Reveal Answer
          </button>
        </div>
      )}

      {/* Answer Reveal Phase */}
      {phase === 'answer_reveal' && (
        <div className="space-y-4">
          {currentQuestion && (
            <div className="bg-green-500/10 border border-green-500 rounded-lg p-4 mb-4">
              <p className="text-green-400 text-sm mb-1">Correct Answer:</p>
              <p className="text-white font-bold">
                {currentQuestion.options?.[currentQuestion.correct_option_index] || 'N/A'}
              </p>
            </div>
          )}
          <button
            onClick={onShowLeaderboard}
            className="w-full bg-gradient-to-r from-quiz-purple-600 to-quiz-pink text-white px-8 py-4 rounded-full font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all"
          >
            <Trophy className="w-5 h-5" />
            Show Leaderboard
          </button>
        </div>
      )}

      {/* Leaderboard Phase */}
      {phase === 'leaderboard' && (
        <div className="space-y-4">
          <p className="text-gray-400 text-sm">Select next question or end quiz:</p>
          <select
            value={selectedQuestionId}
            onChange={(e) => setSelectedQuestionId(e.target.value)}
            className="w-full bg-quiz-dark text-white border border-gray-600 focus:border-quiz-purple-500 rounded-lg px-3 py-2 outline-none"
          >
            <option value="">— Select Next Question —</option>
            {questions.map((q) => (
              <option key={q.id} value={q.id}>
                Q{q.question_order}: {q.question_text.substring(0, 50)}
                {q.question_text.length > 50 ? '...' : ''}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleStartQuestion}
              disabled={!selectedQuestionId}
              className="bg-gradient-to-r from-quiz-purple-600 to-quiz-pink text-white px-6 py-3 rounded-full font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="w-5 h-5" />
              Next
            </button>
            <button
              onClick={onEndQuiz}
              className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 rounded-full font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all"
            >
              <Trophy className="w-5 h-5" />
              End Quiz
            </button>
          </div>
        </div>
      )}

      {/* Finished Phase */}
      {phase === 'finished' && (
        <div className="space-y-4">
          <div className="bg-yellow-500/10 border border-yellow-500 rounded-lg p-4 mb-4">
            <p className="text-yellow-400 font-medium text-center">Quiz Completed!</p>
          </div>
          <button
            onClick={onResetQuiz}
            className="w-full bg-gradient-to-r from-quiz-purple-600 to-quiz-pink text-white px-8 py-4 rounded-full font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all"
          >
            <RotateCcw className="w-5 h-5" />
            Reset Quiz
          </button>
        </div>
      )}

      {/* Phase indicator */}
      <div className="mt-6 pt-4 border-t border-gray-700">
        <p className="text-xs text-gray-500 text-center">
          Current Phase:{' '}
          <span className="text-quiz-purple-400 font-mono">{phase}</span>
        </p>
      </div>
    </div>
  );
}
