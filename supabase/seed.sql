-- STACKUP 2026 Meme Quiz – Seed Data
-- 8 meme-themed questions with predictable join_tokens for testing.

INSERT INTO quiz_questions
  (id, question_text, meme_image_url, options, correct_option_index,
   is_bonus, points, time_limit_seconds, join_token, question_order)
VALUES

-- 1. Ravikishan – Money Follows
(
  'a1b2c3d4-0001-0001-0001-000000000001',
  'Ravikishan bhaiya bol rahe hain — "Paisa peeche aata hai!" Toh seedha question: coding seekhne ke baad kya aata hai?',
  '/memes/ravikishan.jpg',
  '["Paisa hi paisa", "Bugs hi bugs", "Free chai in office", "HR ka rejection email"]',
  0,
  false,
  10,
  30,
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  1
),

-- 2. Halku Re
(
  'a1b2c3d4-0002-0002-0002-000000000002',
  'Halku Re! Yeh meme kis feeling ko perfectly describe karta hai?',
  '/memes/halku-re.jpg',
  '["Exam ke baad freedom ki feeling", "Deadline miss karne ke baad", "Monday morning office jaane ki feeling", "Free pizza milne ki khushi"]',
  2,
  false,
  10,
  30,
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  2
),

-- 3. Depression with Guess – Image-based
(
  'a1b2c3d4-0003-0003-0003-000000000003',
  'Is meme mein developer kya feel kar raha hai? (Hint: Sunday raat 11:59 PM)',
  '/memes/depression-guess.jpg',
  '["Khushi se naach raha hai", "Monday aane se pehle existential crisis", "Side project launch ho gaya", "Git push successful tha"]',
  1,
  false,
  10,
  30,
  'cccccccc-cccc-cccc-cccc-cccccccccccc',
  3
),

-- 4. Ghee Khatam (BONUS)
(
  'a1b2c3d4-0004-0004-0004-000000000004',
  'BONUS ROUND! "Ghee khatam ho gaya!" – Yeh meme AWS ke context mein kya represent karta hai?',
  '/memes/ghee-khatam.jpg',
  '["Free tier limits khatam ho gayi", "S3 bucket full ho gaya", "Database ne resign kar diya", "EC2 instance so gaya"]',
  0,
  true,
  20,
  30,
  'dddddddd-dddd-dddd-dddd-dddddddddddd',
  4
),

-- 5. CID Parody
(
  'a1b2c3d4-0005-0005-0005-000000000005',
  'CID inspector Daya bol raha hai — "Kuch toh gadbad hai!" Yeh line kab use karte hain?',
  '/memes/cid-parody.jpg',
  '["Jab production mein code deploy ho", "Jab console.log hata do aur sab fix ho jaye", "Jab meeting mein sab silent ho jaayein", "Jab WiFi thoda slow ho"]',
  1,
  false,
  10,
  30,
  'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee',
  5
),

-- 6. Ek Kachori Do Samosa – Kya Hai?
(
  'a1b2c3d4-0006-0006-0006-000000000006',
  '"Ek Kachori, Do Samosa — Kya Hai?" Agar yeh ek tech team hoti, toh kya hota?',
  '/memes/kachori-samosa.jpg',
  '["1 PM, 2 Developers — Full Stack Team", "1 Bug, 2 Stack Overflows answers", "1 Deadline, 2 extensions maangi", "1 Chai, 2 coders share karte hain"]',
  0,
  false,
  10,
  30,
  'ffffffff-ffff-ffff-ffff-ffffffffffff',
  6
),

-- 7. Yeh Kya Bakre Ho?
(
  'a1b2c3d4-0007-0007-0007-000000000007',
  '"Yeh Kya Bakre Ho?" — Jab interviewer ne pooch liya "Reverse karo linked list bina extra space ke", tab tumhara reaction?',
  '/memes/bakre-ho.jpg',
  '["Seedha answer de diya", "Puri recursion theory explain kar di", "Munh khula reh gaya — same as meme", "Linked list kya hoti hai pooch liya"]',
  2,
  false,
  10,
  30,
  'a0a0a0a0-a0a0-a0a0-a0a0-a0a0a0a0a0a0',
  7
),

-- 8. CID Gali (BONUS)
(
  'a1b2c3d4-0008-0008-0008-000000000008',
  'BONUS ROUND! CID ki gali mein crime scene mila! Clue hai: "npm install ke baad 47 vulnerabilities found". Suspect kaun hai?',
  '/memes/cid-gali.jpg',
  '["node_modules folder", "package-lock.json", "The developer who last updated deps", "Stack Overflow copy-paste"]',
  0,
  true,
  20,
  30,
  'b1b1b1b1-b1b1-b1b1-b1b1-b1b1b1b1b1b1',
  8
);
