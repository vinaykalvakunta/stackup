import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import RegistrationForm from '../components/RegistrationForm';
import AnswerButtons from '../components/AnswerButtons';
import { getQuestionByToken, registerParticipant, submitAnswer, checkDuplicateAnswer, getParticipantAnswer, supabase } from '../config/supabase';
import toast from 'react-hot-toast';
import { formatScore } from '../utils/scoring';

export default function ParticipantView() {
  const { token } = useParams();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState('register'); // register, check, answer, submitted, feedback
  const [participant, setParticipant] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [alreadyAnswered, setAlreadyAnswered] = useState(false);
  const [answerResult, setAnswerResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadQuestion();
    checkExistingParticipant();
  }, [token]);

  // Listen for quiz reset (phase back to lobby) and clear localStorage
  useEffect(() => {
    const channel = supabase
      .channel('participant_quiz_state')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'quiz_state'
      }, (payload) => {
        if (payload.new?.phase === 'lobby') {
          localStorage.removeItem('participant_id');
          setParticipant(null);
          setStep('register');
          setSelectedOption(null);
          setAnswerResult(null);
          setAlreadyAnswered(false);
        }
      })
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, []);

  async function loadQuestion() {
    setLoading(true);
    try {
      const data = await getQuestionByToken(token);
      if (!data) {
        toast.error('Invalid or expired question link');
        setLoading(false);
        return;
      }
      setQuestion(data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load question:', error);
      toast.error('Failed to load question');
      setLoading(false);
    }
  }

  function checkExistingParticipant() {
    const storedId = localStorage.getItem('participant_id');
    if (storedId) {
      // Verify the participant still exists in the database (may have been deleted on reset)
      supabase
        .from('participants')
        .select('id')
        .eq('id', storedId)
        .single()
        .then(({ data, error }) => {
          if (data && !error) {
            setParticipant({ id: storedId });
            setStep('check');
          } else {
            // Participant was deleted (quiz reset) — clear local storage and re-register
            localStorage.removeItem('participant_id');
            setStep('register');
          }
        });
    }
  }

  useEffect(() => {
    if (step === 'check' && participant && question) {
      checkIfAlreadyAnswered();
    }
  }, [step, participant, question]);

  async function checkIfAlreadyAnswered() {
    try {
      const hasAnswered = await checkDuplicateAnswer(participant.id, question.id);
      if (hasAnswered) {
        setAlreadyAnswered(true);
        setStep('submitted');
        // Try to load the answer to show feedback
        try {
          const result = await getParticipantAnswer(participant.id, question.id);
          setAnswerResult(result);
          setStep('feedback');
        } catch (e) {
          // If can't load answer, just show submitted message
        }
      } else {
        setStep('answer');
      }
    } catch (error) {
      console.error('Failed to check duplicate:', error);
      setStep('answer'); // Allow to continue if check fails
    }
  }

  async function handleRegistration(data) {
    setSubmitting(true);
    try {
      const result = await registerParticipant(data);
      localStorage.setItem('participant_id', result.id);
      setParticipant(result);
      toast.success('Registered successfully!');
      setStep('check');
    } catch (error) {
      console.error('Registration failed:', error);
      toast.error('Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAnswerSelect(index) {
    if (submitting || selectedOption !== null) return;
    
    setSelectedOption(index);
    setSubmitting(true);

    try {
      const result = await submitAnswer(participant.id, question.id, index);
      setAnswerResult(result);
      toast.success('Answer submitted!');
      setStep('feedback');
    } catch (error) {
      console.error('Failed to submit answer:', error);
      toast.error('Failed to submit answer');
      setSelectedOption(null);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-quiz-dark to-quiz-purple-600 flex items-center justify-center">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-quiz-dark to-quiz-purple-600 flex items-center justify-center p-6">
        <div className="text-center">
          <div className="text-white text-3xl font-bold mb-4">Oops!</div>
          <div className="text-white/70 text-xl">This question link is invalid or expired.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-quiz-dark to-quiz-purple-600 p-6">

      <div className="max-w-2xl mx-auto">
        {/* REGISTRATION STEP */}
        {step === 'register' && (
          <div className="mt-12">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-2">Join the Quiz!</h1>
              <p className="text-white/70 text-lg">Register to start playing</p>
            </div>
            <RegistrationForm onSubmit={handleRegistration} loading={submitting} />
          </div>
        )}

        {/* ANSWER STEP */}
        {step === 'answer' && (
          <div className="mt-8">
            <div className="bg-[#1a1a24] rounded-2xl p-6 mb-6 border border-quiz-purple-500 shadow-2xl">
              {question.is_bonus && (
                <div className="text-yellow-400 text-center text-xl font-bold mb-3">
                  🌟 BONUS QUESTION - {question.points} Points!
                </div>
              )}
              <h2 className="text-3xl font-bold text-white mb-4 text-center">
                {question.question_text}
              </h2>
              {question.meme_image_url && (
                <div className="flex justify-center my-6">
                  <img
                    src={question.meme_image_url}
                    alt="Meme"
                    className="max-h-64 rounded-xl shadow-lg object-contain"
                  />
                </div>
              )}
            </div>

            {question.options && (
              <AnswerButtons
                options={question.options}
                onSelect={handleAnswerSelect}
                selectedIndex={selectedOption}
                disabled={submitting}
                correctIndex={null}
              />
            )}

            {submitting && (
              <div className="text-center mt-4 text-white/70">
                Submitting your answer...
              </div>
            )}
          </div>
        )}

        {/* ALREADY SUBMITTED MESSAGE */}
        {step === 'submitted' && alreadyAnswered && (
          <div className="mt-20">
            <div className="bg-[#1a1a24] rounded-2xl p-12 text-center border border-quiz-purple-500 shadow-2xl">
              <div className="text-6xl mb-4">✓</div>
              <h2 className="text-3xl font-bold text-white mb-4">Already Answered!</h2>
              <p className="text-white/70 text-lg">
                You have already submitted your answer for this question.
              </p>
              <div className="mt-8 text-quiz-purple-400 text-xl">
                Wait for the next question to continue playing!
              </div>
            </div>
          </div>
        )}

        {/* FEEDBACK STEP */}
        {step === 'feedback' && answerResult && (
          <div className="mt-20">
            <div className={`bg-[#1a1a24] rounded-2xl p-12 text-center border shadow-2xl ${
              answerResult.is_correct ? 'border-green-500' : 'border-red-500'
            }`}>
              <div className="text-8xl mb-6">
                {answerResult.is_correct ? '🎉' : '😢'}
              </div>
              <h2 className={`text-5xl font-black mb-4 ${
                answerResult.is_correct ? 'text-green-400' : 'text-red-400'
              }`}>
                {answerResult.is_correct ? 'Correct!' : 'Wrong!'}
              </h2>
              <div className="text-white text-3xl font-bold mb-8">
                {formatScore(answerResult.points_awarded)} pts
              </div>
              <div className="mt-8 text-white/70 text-xl">
                Wait for the next question...
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
