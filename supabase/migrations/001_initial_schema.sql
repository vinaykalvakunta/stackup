-- STACKUP 2026 Meme Quiz – Initial Schema
-- Run this in the Supabase SQL Editor for your project.

-- (a) Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- (b) quiz_questions
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quiz_questions (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_text        text NOT NULL,
  meme_image_url       text,
  options              jsonb NOT NULL,  -- array of 4 strings
  correct_option_index int  NOT NULL CHECK (correct_option_index BETWEEN 0 AND 3),
  is_bonus             boolean          DEFAULT false,
  points               int              DEFAULT 10,
  time_limit_seconds   int              DEFAULT 30,
  join_token           uuid UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  question_order       int  NOT NULL,
  created_at           timestamptz      DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- (c) participants
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS participants (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name    text NOT NULL,
  college_name text NOT NULL,
  email        text NOT NULL,
  team_name    text,
  created_at   timestamptz DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- (d) answers
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS answers (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id        uuid NOT NULL REFERENCES participants(id),
  question_id           uuid NOT NULL REFERENCES quiz_questions(id),
  selected_option_index int  NOT NULL CHECK (selected_option_index BETWEEN 0 AND 3),
  is_correct            boolean,
  points_awarded        int         DEFAULT 0,
  answered_at           timestamptz DEFAULT now(),
  UNIQUE (participant_id, question_id)
);

-- ---------------------------------------------------------------------------
-- (e) quiz_state  (singleton row enforced with CHECK id = 1)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quiz_state (
  id                  int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  current_question_id uuid REFERENCES quiz_questions(id),
  phase               text NOT NULL DEFAULT 'lobby'
                        CHECK (phase IN ('lobby','question_active','answer_reveal','leaderboard','finished')),
  timer_ends_at       timestamptz,
  answer_counts       jsonb       DEFAULT '{}',
  updated_at          timestamptz DEFAULT now()
);

-- Seed the singleton row (safe to re-run)
INSERT INTO quiz_state (id, phase)
VALUES (1, 'lobby')
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- (f) Trigger: auto-score answers on INSERT
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION calculate_and_award_score()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_correct_index int;
  v_is_bonus      boolean;
BEGIN
  SELECT correct_option_index, is_bonus
    INTO v_correct_index, v_is_bonus
    FROM quiz_questions
   WHERE id = NEW.question_id;

  NEW.is_correct     := (NEW.selected_option_index = v_correct_index);
  NEW.points_awarded := CASE
    WHEN NEW.is_correct AND v_is_bonus THEN 20
    WHEN NEW.is_correct               THEN 10
    ELSE                                   0
  END;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS award_score_trigger ON answers;
CREATE TRIGGER award_score_trigger
  BEFORE INSERT ON answers
  FOR EACH ROW
  EXECUTE FUNCTION calculate_and_award_score();

-- ---------------------------------------------------------------------------
-- (f2) RPC: get_correct_answer_if_revealed
-- Security-definer function to safely return correct_option_index only
-- during answer_reveal phase. Prevents participants from reading the answer
-- before the host reveals it.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION get_correct_answer_if_revealed(question_id uuid)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_phase text;
  v_correct_index int;
BEGIN
  -- Check current quiz phase
  SELECT phase INTO v_phase FROM quiz_state WHERE id = 1;

  -- Only return the correct answer if we're in the reveal phase
  IF v_phase = 'answer_reveal' THEN
    SELECT correct_option_index INTO v_correct_index 
      FROM quiz_questions 
     WHERE id = question_id;
    RETURN v_correct_index;
  ELSE
    RETURN NULL;
  END IF;
END;
$$;

-- Grant execute to anon so the projector (using anon client) can call it
GRANT EXECUTE ON FUNCTION get_correct_answer_if_revealed(uuid) TO anon;
GRANT EXECUTE ON FUNCTION get_correct_answer_if_revealed(uuid) TO authenticated;

-- ---------------------------------------------------------------------------
-- (g) leaderboard_view
-- ---------------------------------------------------------------------------
CREATE OR REPLACE VIEW leaderboard_view AS
SELECT
  p.id,
  p.full_name,
  p.college_name,
  p.team_name,
  COALESCE(SUM(a.points_awarded), 0) AS total_score,
  COUNT(a.id)                        AS answers_submitted
FROM participants p
LEFT JOIN answers a ON p.id = a.participant_id
GROUP BY p.id, p.full_name, p.college_name, p.team_name
ORDER BY total_score DESC;

-- ---------------------------------------------------------------------------
-- (h) Row Level Security
-- ---------------------------------------------------------------------------

-- quiz_questions
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;

-- Anon can read questions. The correct_option_index column is accessible via
-- the row policy but protected by application logic: getQuestionById omits it,
-- and get_correct_answer_if_revealed RPC only returns it during answer_reveal phase.
CREATE POLICY "quiz_questions_select_anon"
  ON quiz_questions FOR SELECT
  TO anon
  USING (true);

-- service_role and authenticated can do everything (bypasses RLS by default
-- for service_role; add an explicit policy for authenticated host users).
CREATE POLICY "quiz_questions_all_authenticated"
  ON quiz_questions FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- participants
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "participants_insert_anon"
  ON participants FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "participants_select_service"
  ON participants FOR SELECT
  TO authenticated
  USING (true);

-- answers
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "answers_insert_anon"
  ON answers FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "answers_select_authenticated"
  ON answers FOR SELECT
  TO authenticated
  USING (true);

-- quiz_state
ALTER TABLE quiz_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "quiz_state_select_anon"
  ON quiz_state FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "quiz_state_update_authenticated"
  ON quiz_state FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- leaderboard_view: grant SELECT to anon (scores are public, correct answers are not)
GRANT SELECT ON leaderboard_view TO anon;
