import { useState, useEffect } from 'react';
import useQuizState from '../hooks/useQuizState';
import QuestionManager from '../components/QuestionManager';
import QuizControls from '../components/QuizControls';
import { getQuestionsForHost, insertQuestion, updateQuestion, deleteQuestion, getParticipants, supabase } from '../config/supabase';
import toast from 'react-hot-toast';
import Papa from 'papaparse';
import { Download } from 'lucide-react';

export default function HostDashboard() {
  const { quizState, loading: quizLoading, error: quizError, startQuestion, revealAnswer, showLeaderboard, endQuiz, resetQuiz } = useQuizState();
  const [questions, setQuestions] = useState([]);
  const [participantCount, setParticipantCount] = useState(0);
  const [answerCount, setAnswerCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuestions();
    loadParticipantCount();

    // Realtime: update participant count on any insert/delete
    const channel = supabase
      .channel('host_participants')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'participants' }, () => {
        loadParticipantCount();
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  useEffect(() => {
    // Parse answer_counts from quizState
    if (quizState?.answer_counts) {
      try {
        const counts = typeof quizState.answer_counts === 'string' 
          ? JSON.parse(quizState.answer_counts) 
          : quizState.answer_counts;
        const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
        setAnswerCount(total);
      } catch (e) {
        setAnswerCount(0);
      }
    } else {
      setAnswerCount(0);
    }
  }, [quizState?.answer_counts]);

  async function loadQuestions() {
    try {
      const data = await getQuestionsForHost();
      setQuestions(data || []);
    } catch (error) {
      console.error('Failed to load questions:', error);
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  }

  async function loadParticipantCount() {
    try {
      const participants = await getParticipants();
      setParticipantCount(participants?.length || 0);
    } catch (error) {
      console.error('Failed to load participants:', error);
    }
  }

  async function handleCreateQuestion(data) {
    try {
      await insertQuestion(data);
      toast.success('Question created successfully');
      loadQuestions();
    } catch (error) {
      console.error('Failed to create question:', error);
      toast.error('Failed to create question');
    }
  }

  async function handleUpdateQuestion(id, data) {
    try {
      await updateQuestion(id, data);
      toast.success('Question updated successfully');
      loadQuestions();
    } catch (error) {
      console.error('Failed to update question:', error);
      toast.error('Failed to update question');
    }
  }

  async function handleDeleteQuestion(id) {
    try {
      await deleteQuestion(id);
      toast.success('Question deleted successfully');
      loadQuestions();
    } catch (error) {
      console.error('Failed to delete question:', error);
      toast.error('Failed to delete question');
    }
  }

  async function handleStartQuestion(questionId) {
    const question = questions.find(q => q.id === questionId);
    if (!question) {
      toast.error('Question not found');
      return;
    }
    try {
      await startQuestion(questionId, question.time_limit_seconds);
      toast.success('Question started!');
    } catch (error) {
      console.error('Failed to start question:', error);
      toast.error('Failed to start question');
    }
  }

  async function handleRevealAnswer() {
    try {
      await revealAnswer();
      toast.success('Answer revealed!');
    } catch (error) {
      console.error('Failed to reveal answer:', error);
      toast.error('Failed to reveal answer');
    }
  }

  async function handleShowLeaderboard() {
    try {
      await showLeaderboard();
      toast.success('Showing leaderboard');
    } catch (error) {
      console.error('Failed to show leaderboard:', error);
      toast.error('Failed to show leaderboard');
    }
  }

  async function handleEndQuiz() {
    try {
      await endQuiz();
      toast.success('Quiz ended!');
    } catch (error) {
      console.error('Failed to end quiz:', error);
      toast.error('Failed to end quiz');
    }
  }

  async function handleResetQuiz() {
    try {
      await resetQuiz();
      setParticipantCount(0);
      setAnswerCount(0);
      toast.success('Quiz reset!');
    } catch (error) {
      console.error('Failed to reset quiz:', error);
      toast.error('Failed to reset quiz');
    }
  }

  async function handleDownloadCSV() {
    try {
      const participants = await getParticipants();
      if (!participants || participants.length === 0) {
        toast.error('No participants to export');
        return;
      }

      const csv = Papa.unparse(participants);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `stackup-participants-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      toast.success('CSV downloaded successfully');
    } catch (error) {
      console.error('Failed to download CSV:', error);
      toast.error('Failed to download CSV');
    }
  }

  if (loading || quizLoading) {
    return (
      <div className="min-h-screen bg-quiz-dark flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  if (quizError) {
    return (
      <div className="min-h-screen bg-quiz-dark flex items-center justify-center">
        <div className="text-red-500 text-2xl">Error: {quizError.message}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-quiz-dark p-6">
      
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8 text-center bg-gradient-to-r from-quiz-purple-500 to-quiz-pink bg-clip-text text-transparent">
          Host Dashboard
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Question Management Section */}
          <div className="bg-[#1a1a24] rounded-xl p-6 border border-quiz-purple-500/30">
            <h2 className="text-2xl font-bold text-white mb-4">Question Management</h2>
            <QuestionManager
              questions={questions}
              onCreate={handleCreateQuestion}
              onUpdate={handleUpdateQuestion}
              onDelete={handleDeleteQuestion}
            />
          </div>

          {/* Quiz Controls Section */}
          <div className="bg-[#1a1a24] rounded-xl p-6 border border-quiz-purple-500/30">
            <h2 className="text-2xl font-bold text-white mb-4">Quiz Controls</h2>
            <QuizControls
              quizState={quizState}
              questions={questions}
              onStartQuestion={handleStartQuestion}
              onRevealAnswer={handleRevealAnswer}
              onShowLeaderboard={handleShowLeaderboard}
              onEndQuiz={handleEndQuiz}
              onResetQuiz={handleResetQuiz}
            />
          </div>
        </div>

        {/* Live Monitoring Panel */}
        <div className="mt-6 bg-[#1a1a24] rounded-xl p-6 border border-quiz-purple-500/30">
          <h2 className="text-2xl font-bold text-white mb-4">Live Monitoring</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-quiz-dark rounded-lg p-4 border border-quiz-purple-400/20">
              <div className="text-quiz-purple-400 text-sm uppercase tracking-wide mb-1">Current Phase</div>
              <div className="text-white text-2xl font-bold">{quizState?.phase || 'N/A'}</div>
            </div>
            
            <div className="bg-quiz-dark rounded-lg p-4 border border-quiz-purple-400/20">
              <div className="text-quiz-purple-400 text-sm uppercase tracking-wide mb-1">Participants</div>
              <div className="text-white text-2xl font-bold">{participantCount}</div>
            </div>
            
            <div className="bg-quiz-dark rounded-lg p-4 border border-quiz-purple-400/20">
              <div className="text-quiz-purple-400 text-sm uppercase tracking-wide mb-1">Answers (Current Q)</div>
              <div className="text-white text-2xl font-bold">{answerCount}</div>
            </div>
          </div>

          <button
            onClick={handleDownloadCSV}
            className="flex items-center gap-2 bg-gradient-to-r from-quiz-purple-600 to-quiz-pink text-white px-6 py-3 rounded-full font-bold hover:scale-105 transform transition"
          >
            <Download size={20} />
            Download Participant CSV
          </button>
        </div>
      </div>
    </div>
  );
}
