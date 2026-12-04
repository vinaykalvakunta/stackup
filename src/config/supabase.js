import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Check .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
});

// ----------------------------------------------------------------------------
// Helper functions
// ----------------------------------------------------------------------------

/**
 * Get all quiz questions for the host (includes correct_option_index).
 * Only use this in the host dashboard, never expose to participants.
 */
export async function getQuestionsForHost() {
  const { data, error } = await supabase
    .from('quiz_questions')
    .select('*')
    .order('question_order', { ascending: true });

  if (error) throw error;
  return data;
}


export async function getQuestions() {
  const { data, error } = await supabase
    .from('quiz_questions')
    .select('id, question_text, meme_image_url, options, is_bonus, points, time_limit_seconds, join_token, question_order')
    .order('question_order', { ascending: true });

  if (error) throw error;
  return data;
}

/**
 * Get the current quiz state (singleton row).
 */
export async function getQuizState() {
  const { data, error } = await supabase
    .from('quiz_state')
    .select('*')
    .eq('id', 1)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Register a new participant.
 * @param {Object} data - { full_name, college_name, email, team_name? }
 * @returns {Object} - Inserted participant with id
 */
export async function registerParticipant(data) {
  const { data: participant, error } = await supabase
    .from('participants')
    .insert(data)
    .select()
    .single();

  if (error) throw error;
  return participant;
}

/**
 * Submit an answer for a participant.
 * The database trigger automatically scores the answer.
 * @param {string} participantId
 * @param {string} questionId
 * @param {number} selectedOptionIndex - 0-3
 * @returns {Object} - Inserted answer with is_correct and points_awarded
 */
export async function submitAnswer(participantId, questionId, selectedOptionIndex) {
  const { data, error } = await supabase
    .from('answers')
    .insert({
      participant_id: participantId,
      question_id: questionId,
      selected_option_index: selectedOptionIndex
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Check if a participant has already answered a specific question.
 * @param {string} participantId
 * @param {string} questionId
 * @returns {boolean} - true if already answered
 */
export async function checkDuplicateAnswer(participantId, questionId) {
  const { data, error } = await supabase
    .from('answers')
    .select('id')
    .eq('participant_id', participantId)
    .eq('question_id', questionId);

  if (error) throw error;
  return data && data.length > 0;
}

/**
 * Get the leaderboard (top 30 participants by total_score).
 */
export async function getLeaderboard() {
  const { data, error } = await supabase
    .from('leaderboard_view')
    .select('*')
    .limit(30);

  if (error) throw error;
  return data;
}

/**
 * Get a specific answer for a participant and question.
 * Used to show feedback after answer reveal.
 * @param {string} participantId
 * @param {string} questionId
 * @returns {Object} - { is_correct, points_awarded }
 */
export async function getParticipantAnswer(participantId, questionId) {
  const { data, error } = await supabase
    .from('answers')
    .select('is_correct, points_awarded')
    .eq('participant_id', participantId)
    .eq('question_id', questionId)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Update the quiz state (host-only operation).
 * This requires authenticated or service_role permissions.
 * @param {Object} patch - Fields to update
 */
export async function updateQuizState(patch) {
  const { data, error } = await supabase
    .from('quiz_state')
    .update({
      ...patch,
      updated_at: new Date().toISOString()
    })
    .eq('id', 1)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ----------------------------------------------------------------------------
// Question CRUD helpers (host-only)
// ----------------------------------------------------------------------------

/**
 * Insert a new quiz question.
 * Generates a join_token via crypto.randomUUID().
 * @param {Object} data - Question fields
 */
export async function insertQuestion(data) {
  const questionData = {
    ...data,
    join_token: data.join_token || crypto.randomUUID()
  };
  const { data: question, error } = await supabase
    .from('quiz_questions')
    .insert(questionData)
    .select()
    .single();

  if (error) throw error;
  return question;
}

/**
 * Update an existing quiz question.
 * @param {string} id - Question UUID
 * @param {Object} data - Fields to update
 */
export async function updateQuestion(id, data) {
  const { data: question, error } = await supabase
    .from('quiz_questions')
    .update(data)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return question;
}

/**
 * Delete a quiz question.
 * @param {string} id - Question UUID
 */
export async function deleteQuestion(id) {
  const { error } = await supabase
    .from('quiz_questions')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

/**
 * Get a single question by its UUID (used by ProjectorView).
 * Does NOT include correct_option_index to prevent anon clients from reading it directly.
 * @param {string} id - Question UUID
 */
export async function getQuestionById(id) {
  const { data, error } = await supabase
    .from('quiz_questions')
    .select('id, question_text, meme_image_url, options, is_bonus, points, time_limit_seconds, join_token')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get the correct answer for a question via a security-definer RPC.
 * This RPC only returns the correct_option_index when the quiz is in answer_reveal phase,
 * preventing participants from reading the answer before it's revealed.
 * @param {string} questionId - Question UUID
 * @returns {number|null} - correct_option_index (0-3) or null if not in reveal phase
 */
export async function getCorrectAnswer(questionId) {
  const { data, error } = await supabase
    .rpc('get_correct_answer_if_revealed', { question_id: questionId });

  if (error) throw error;
  return data;
}

/**
 * Get a single question by its join_token (used by ParticipantView).
 * @param {string} token - join_token UUID
 */
export async function getQuestionByToken(token) {
  const { data, error } = await supabase
    .from('quiz_questions')
    .select('id, question_text, meme_image_url, options, is_bonus, points, time_limit_seconds, join_token')
    .eq('join_token', token)
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get all registered participants.
 * Used for the CSV export and monitoring panel in HostDashboard.
 */
export async function getParticipants() {
  const { data, error } = await supabase
    .from('participants')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data;
}

export default supabase;
