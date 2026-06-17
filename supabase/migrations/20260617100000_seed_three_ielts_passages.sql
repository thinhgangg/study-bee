-- Seed three IELTS Reading Passages and one Full Test (Exactly 40 questions)

-- 0. Clean up any existing data for these specific seed IDs to prevent unique constraint or foreign key violations.
delete from public.user_reading_answers where question_id in (
  select id from public.reading_questions where passage_id in (
    '20000000-0000-4000-8000-000000000011',
    '20000000-0000-4000-8000-000000000012',
    '20000000-0000-4000-8000-000000000013'
  )
);

delete from public.user_reading_attempts where passage_id in (
  '20000000-0000-4000-8000-000000000011',
  '20000000-0000-4000-8000-000000000012',
  '20000000-0000-4000-8000-000000000013'
);

delete from public.reading_question_answers where question_id in (
  select id from public.reading_questions where passage_id in (
    '20000000-0000-4000-8000-000000000011',
    '20000000-0000-4000-8000-000000000012',
    '20000000-0000-4000-8000-000000000013'
  )
);

delete from public.reading_question_options where question_id in (
  select id from public.reading_questions where passage_id in (
    '20000000-0000-4000-8000-000000000011',
    '20000000-0000-4000-8000-000000000012',
    '20000000-0000-4000-8000-000000000013'
  )
);

delete from public.reading_questions where passage_id in (
  '20000000-0000-4000-8000-000000000011',
  '20000000-0000-4000-8000-000000000012',
  '20000000-0000-4000-8000-000000000013'
);

delete from public.reading_passage_sections where passage_id in (
  '20000000-0000-4000-8000-000000000011',
  '20000000-0000-4000-8000-000000000012',
  '20000000-0000-4000-8000-000000000013'
);

delete from public.reading_test_passages where test_id = '20000000-0000-4000-8000-000000000001';
delete from public.reading_tests where id = '20000000-0000-4000-8000-000000000001';

delete from public.reading_passages where id in (
  '20000000-0000-4000-8000-000000000011',
  '20000000-0000-4000-8000-000000000012',
  '20000000-0000-4000-8000-000000000013'
);

-- 1. Insert Reading Test
insert into public.reading_tests (
  id,
  title,
  slug,
  description,
  topic,
  difficulty,
  estimated_time,
  is_published,
  published_at
) values (
  '20000000-0000-4000-8000-000000000001',
  'IELTS Academic Reading Practice Test 1',
  'ielts-academic-reading-practice-test-1',
  'A full Academic Reading practice test containing 3 passages with exactly 40 questions (Passage 1: 13 Qs, Passage 2: 13 Qs, Passage 3: 14 Qs) covering multiple question types.',
  'Academic Mix',
  6.5,
  60,
  true,
  now()
) on conflict (id) do update set
  title = excluded.title,
  slug = excluded.slug,
  description = excluded.description,
  topic = excluded.topic,
  difficulty = excluded.difficulty,
  estimated_time = excluded.estimated_time,
  is_published = excluded.is_published,
  published_at = excluded.published_at;


-- 2. Insert 3 Reading Passages
insert into public.reading_passages (
  id,
  title,
  slug,
  content,
  topic,
  difficulty,
  estimated_time,
  source,
  is_published,
  published_at,
  passage_number,
  is_standalone
) values
  (
    '20000000-0000-4000-8000-000000000011',
    'The Evolution of Sleep',
    'the-evolution-of-sleep',
    E'Sleep is a biological mystery that has puzzled scientists for centuries. While it seems to place animals at a disadvantage by making them vulnerable to predators, sleep is universal across the animal kingdom. Even insects and simple worms exhibit states of rest that resemble sleep. Researchers believe that sleep evolved to perform essential functions, particularly cellular repair and brain reorganization.\n\nDuring slow-wave sleep, which is the deepest stage of non-REM sleep, the brain undergoes a process of renewal. Metabolic waste is cleared out, and memory consolidation occurs. This consolidation transfers temporary short-term memories from the hippocampus to the neocortex for long-term storage. Without this process, learning and retaining new skills becomes extremely difficult.\n\nAnother fascinating evolutionary adaptation is unihemispheric sleep. This occurs in certain birds and marine mammals, such as dolphins. These animals can sleep with one half of their brain awake while the other half rests. This allows them to stay alert to predators, keep swimming, or control breathing while obtaining necessary rest.',
    'Science & Health',
    5.5,
    20,
    'StudyBee Academic',
    true,
    now(),
    1,
    false
  ),
  (
    '20000000-0000-4000-8000-000000000012',
    'The Rise of Haptic Technology',
    'the-rise-of-haptic-technology',
    E'Haptic technology, which replicates the sense of touch, is transforming how we interact with machines. By converting electrical signals into physical feedback, it allows users to feel virtual objects. While early systems were limited to basic vibrations in cellphones, modern haptics can simulate texture, weight, and resistance.\n\nIn gaming and virtual reality, haptic devices create immersive experiences. Actuators in controllers or gloves push back against the user\'s hands to simulate grasping a solid object. This force feedback gives digital spaces a sense of physical reality that visuals alone cannot provide. Designers can customize the tactile feedback to match materials like rough stone or soft fabric.\n\nBeyond entertainment, haptics has critical applications in professional training. In medicine, surgical simulators use haptics to let students feel the difference between healthy and damaged tissue. This allows them to practice complex procedures in a risk-free environment. Similar technology is used to train pilots and operators of heavy machinery.',
    'Technology',
    6.5,
    20,
    'StudyBee Academic',
    true,
    now(),
    2,
    false
  ),
  (
    '20000000-0000-4000-8000-000000000013',
    'The History and Future of Agriculture',
    'the-history-and-future-of-agriculture',
    E'For thousands of years, humans lived as nomadic hunter-gatherers. This changed during the Neolithic Revolution, when people began settling down to cultivate crops and domesticate animals. This transition marked the birth of agriculture, allowing human populations to grow and permanent settlements to form.\n\nIn the 20th century, agriculture underwent massive industrialization. The introduction of synthetic chemical fertilizers and advanced machinery significantly increased crop yields. This Green Revolution saved millions from starvation but also created environmental concerns, such as soil depletion and water pollution.\n\nToday, the future of agriculture lies in high-tech solutions. Vertical farming grows crops in stacked layers indoors, using 95% less water and no soil. Smart farming uses sensors, drones, and artificial intelligence to monitor soil moisture and crop health, reducing waste and maximizing efficiency.',
    'Society & Environment',
    7.0,
    20,
    'StudyBee Academic',
    true,
    now(),
    3,
    false
  )
on conflict (id) do update set
  title = excluded.title,
  slug = excluded.slug,
  content = excluded.content,
  topic = excluded.topic,
  difficulty = excluded.difficulty,
  estimated_time = excluded.estimated_time,
  source = excluded.source,
  is_published = excluded.is_published,
  published_at = excluded.published_at,
  passage_number = excluded.passage_number,
  is_standalone = excluded.is_standalone;


-- 3. Link Test and Passages
insert into public.reading_test_passages (test_id, passage_id, passage_number) values
  ('20000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000011', 1),
  ('20000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000012', 2),
  ('20000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000013', 3)
on conflict (test_id, passage_number) do update set passage_id = excluded.passage_id;


-- 4. Insert Passage Sections
insert into public.reading_passage_sections (id, passage_id, label, content, order_index) values
  -- Passage 1 Sections
  ('21000000-0000-4000-8000-000000000011', '20000000-0000-4000-8000-000000000011', 'A', 'Sleep is a biological mystery that has puzzled scientists for centuries. While it seems to place animals at a disadvantage by making them vulnerable to predators, sleep is universal across the animal kingdom. Even insects and simple worms exhibit states of rest that resemble sleep. Researchers believe that sleep evolved to perform essential functions, particularly cellular repair and brain reorganization.', 0),
  ('21000000-0000-4000-8000-000000000012', '20000000-0000-4000-8000-000000000011', 'B', 'During slow-wave sleep, which is the deepest stage of non-REM sleep, the brain undergoes a process of renewal. Metabolic waste is cleared out, and memory consolidation occurs. This consolidation transfers temporary short-term memories from the hippocampus to the neocortex for long-term storage. Without this process, learning and retaining new skills becomes extremely difficult.', 1),
  ('21000000-0000-4000-8000-000000000013', '20000000-0000-4000-8000-000000000011', 'C', 'Another fascinating evolutionary adaptation is unihemispheric sleep. This occurs in certain birds and marine mammals, such as dolphins. These animals can sleep with one half of their brain awake while the other half rests. This allows them to stay alert to predators, keep swimming, or control breathing while obtaining necessary rest.', 2),
  
  -- Passage 2 Sections
  ('21000000-0000-4000-8000-000000000021', '20000000-0000-4000-8000-000000000012', 'A', 'Haptic technology, which replicates the sense of touch, is transforming how we interact with machines. By converting electrical signals into physical feedback, it allows users to feel virtual objects. While early systems were limited to basic vibrations in cellphones, modern haptics can simulate texture, weight, and resistance.', 0),
  ('21000000-0000-4000-8000-000000000022', '20000000-0000-4000-8000-000000000012', 'B', 'In gaming and virtual reality, haptic devices create immersive experiences. Actuators in controllers or gloves push back against the user''s hands to simulate grasping a solid object. This force feedback gives digital spaces a sense of physical reality that visuals alone cannot provide. Designers can customize the tactile feedback to match materials like rough stone or soft fabric.', 1),
  ('21000000-0000-4000-8000-000000000023', '20000000-0000-4000-8000-000000000012', 'C', 'Beyond entertainment, haptics has critical applications in professional training. In medicine, surgical simulators use haptics to let students feel the difference between healthy and damaged tissue. This allows them to practice complex procedures in a risk-free environment. Similar technology is used to train pilots and operators of heavy machinery.', 2),
  
  -- Passage 3 Sections
  ('21000000-0000-4000-8000-000000000031', '20000000-0000-4000-8000-000000000013', 'A', 'For thousands of years, humans lived as nomadic hunter-gatherers. This changed during the Neolithic Revolution, when people began settling down to cultivate crops and domesticate animals. This transition marked the birth of agriculture, allowing human populations to grow and permanent settlements to form.', 0),
  ('21000000-0000-4000-8000-000000000032', '20000000-0000-4000-8000-000000000013', 'B', 'In the 20th century, agriculture underwent massive industrialization. The introduction of synthetic chemical fertilizers and advanced machinery significantly increased crop yields. This Green Revolution saved millions from starvation but also created environmental concerns, such as soil depletion and water pollution.', 1),
  ('21000000-0000-4000-8000-000000000033', '20000000-0000-4000-8000-000000000013', 'C', 'Today, the future of agriculture lies in high-tech solutions. Vertical farming grows crops in stacked layers indoors, using 95% less water and no soil. Smart farming uses sensors, drones, and artificial intelligence to monitor soil moisture and crop health, reducing waste and maximizing efficiency.', 2)
on conflict (id) do update set
  label = excluded.label,
  content = excluded.content,
  order_index = excluded.order_index;


-- 5. Insert Reading Questions (Exactly 40 Questions)
insert into public.reading_questions (id, passage_id, question_group, order_index, question_type, prompt, explanation) values
  -- Passage 1: Sleep (Questions 1 to 13)
  ('22000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000011', 'Questions 1-5', 0, 'true_false_not_given', 'Sleep is observed across all animal species.', 'Section A says: "sleep is universal across the animal kingdom. Even insects and simple worms exhibit states of rest that resemble sleep."'),
  ('22000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000011', 'Questions 1-5', 1, 'true_false_not_given', 'Deep sleep is exclusively found in humans.', 'Section A says sleep is universal across the animal kingdom; it is not stated to be exclusive to humans.'),
  ('22000000-0000-4000-8000-000000000003', '20000000-0000-4000-8000-000000000011', 'Questions 1-5', 2, 'true_false_not_given', 'Unihemispheric sleep helps animals stay safe from predators.', 'Section C says: "This allows them to stay alert to predators..."'),
  ('22000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000011', 'Questions 1-5', 3, 'true_false_not_given', 'Lack of sleep causes immediate brain damage.', 'The text explains that learning becomes difficult, but does not state it causes immediate permanent brain damage.'),
  ('22000000-0000-4000-8000-000000000005', '20000000-0000-4000-8000-000000000011', 'Questions 1-5', 4, 'true_false_not_given', 'Marine mammals sleep with both hemispheres resting at once.', 'Section C notes dolphins and some birds use unihemispheric sleep (half the brain awake).'),
  ('22000000-0000-4000-8000-000000000006', '20000000-0000-4000-8000-000000000011', 'Questions 6-13', 5, 'multiple_choice', 'What is the primary function of slow-wave sleep in Section B?', 'Section B states that metabolic waste is cleared out, and memory consolidation occurs.'),
  ('22000000-0000-4000-8000-000000000007', '20000000-0000-4000-8000-000000000011', 'Questions 6-13', 6, 'multiple_choice', 'Where are short-term memories stored initially?', 'Section B says: "transfers temporary short-term memories from the hippocampus to the neocortex..."'),
  ('22000000-0000-4000-8000-000000000008', '20000000-0000-4000-8000-000000000011', 'Questions 6-13', 7, 'multiple_choice', 'Which organ is responsible for neocortical long-term storage?', 'Section B states short-term memories are sent to the neocortex for long-term storage.'),
  ('22000000-0000-4000-8000-000000000009', '20000000-0000-4000-8000-000000000011', 'Questions 6-13', 8, 'multiple_choice', 'What is the main challenge of sleep for animals?', 'Section A states that sleep makes them vulnerable to predators.'),
  ('22000000-0000-4000-8000-00000000000a', '20000000-0000-4000-8000-000000000011', 'Questions 6-13', 9, 'multiple_choice', 'Which animal is specifically mentioned to sleep with half its brain awake?', 'Section C explicitly mentions dolphins.'),
  ('22000000-0000-4000-8000-00000000000b', '20000000-0000-4000-8000-000000000011', 'Questions 6-13', 10, 'multiple_choice', 'Why do simple worms exhibit states of rest?', 'Section A: "Even insects and simple worms exhibit states of rest that resemble sleep."'),
  ('22000000-0000-4000-8000-00000000000c', '20000000-0000-4000-8000-000000000011', 'Questions 6-13', 11, 'multiple_choice', 'What happens when brain reorganization fails due to sleep deprivation?', 'Section B says: "learning and retaining new skills becomes extremely difficult."'),
  ('22000000-0000-4000-8000-00000000000d', '20000000-0000-4000-8000-000000000011', 'Questions 6-13', 12, 'multiple_choice', 'Unihemispheric sleep allows animals to keep:', 'Section C: "...allows them to stay alert to predators, keep swimming, or control breathing..."'),

  -- Passage 2: Haptic Technology (Questions 14 to 26)
  ('22000000-0000-4000-8000-00000000000e', '20000000-0000-4000-8000-000000000012', 'Questions 14-20', 0, 'summary_completion', 'Haptic devices convert electrical signals into physical _______.', 'Section A: "By converting electrical signals into physical feedback..." and "...limited to basic vibrations..."'),
  ('22000000-0000-4000-8000-00000000000f', '20000000-0000-4000-8000-000000000012', 'Questions 14-20', 1, 'summary_completion', 'These sensors enable users to feel the texture and _______ of virtual objects.', 'Section A says: "modern haptics can simulate texture, weight, and resistance."'),
  ('22000000-0000-4000-8000-000000000010', '20000000-0000-4000-8000-000000000012', 'Questions 14-20', 2, 'summary_completion', 'In medical training, surgeons use haptics to practice complex _______ without risking lives.', 'Section C says: "This allows them to practice complex procedures in a risk-free environment."'),
  ('22000000-0000-4000-8000-000000000011', '20000000-0000-4000-8000-000000000012', 'Questions 14-20', 3, 'summary_completion', 'Early haptic systems were limited to basic _______ in cellphones.', 'Section A says: "...limited to basic vibrations in cellphones..."'),
  ('22000000-0000-4000-8000-000000000012', '20000000-0000-4000-8000-000000000012', 'Questions 14-20', 4, 'summary_completion', 'Tactile feedback can be customized to match materials like rough _______.', 'Section B: "match materials like rough stone or soft fabric."'),
  ('22000000-0000-4000-8000-000000000013', '20000000-0000-4000-8000-000000000012', 'Questions 14-20', 5, 'summary_completion', 'Controllers use actuators to push back, providing _______ feedback.', 'Section B: "This force feedback gives digital spaces a sense of physical reality..."'),
  ('22000000-0000-4000-8000-000000000014', '20000000-0000-4000-8000-000000000012', 'Questions 14-20', 6, 'summary_completion', 'Haptics allows surgical students to differentiate between healthy and _______ tissue.', 'Section C: "feel the difference between healthy and damaged tissue."'),
  ('22000000-0000-4000-8000-000000000015', '20000000-0000-4000-8000-000000000012', 'Questions 21-26', 7, 'multiple_choice', 'What does haptic technology simulate?', 'Section A: "Haptic technology, which replicates the sense of touch..."'),
  ('22000000-0000-4000-8000-000000000016', '20000000-0000-4000-8000-000000000012', 'Questions 21-26', 8, 'multiple_choice', 'What provides force feedback in VR gloves?', 'Section B: "Actuators in controllers or gloves push back..."'),
  ('22000000-0000-4000-8000-000000000017', '20000000-0000-4000-8000-000000000012', 'Questions 21-26', 9, 'multiple_choice', 'Which industry first used simple vibrations in cellphones?', 'Section A: "...limited to basic vibrations in cellphones..."'),
  ('22000000-0000-4000-8000-000000000018', '20000000-0000-4000-8000-000000000012', 'Questions 21-26', 10, 'multiple_choice', 'In which of the following areas is haptics NOT used for training?', 'The passage mentions medicine, pilots, and heavy machinery, but not culinary arts.'),
  ('22000000-0000-4000-8000-000000000019', '20000000-0000-4000-8000-000000000012', 'Questions 21-26', 11, 'multiple_choice', 'Designers customize tactile feedback to represent:', 'Section B: "...tactile feedback to match materials like rough stone or soft fabric."'),
  ('22000000-0000-4000-8000-00000000001a', '20000000-0000-4000-8000-000000000012', 'Questions 21-26', 12, 'multiple_choice', 'Surgical simulators are used to let students practice:', 'Section C: "...allows them to practice complex procedures in a risk-free environment."'),

  -- Passage 3: Agriculture (Questions 27 to 40)
  ('22000000-0000-4000-8000-00000000001b', '20000000-0000-4000-8000-000000000013', 'Questions 27-29', 0, 'matching_headings', 'Paragraph A', 'Paragraph A describes the Neolithic Revolution where humans transitioned from hunting-gathering to farming.'),
  ('22000000-0000-4000-8000-00000000001c', '20000000-0000-4000-8000-000000000013', 'Questions 27-29', 1, 'matching_headings', 'Paragraph B', 'Paragraph B outlines the industrialization of agriculture in the 20th century and chemical fertilizers.'),
  ('22000000-0000-4000-8000-00000000001d', '20000000-0000-4000-8000-000000000013', 'Questions 27-29', 2, 'matching_headings', 'Paragraph C', 'Paragraph C discusses high-tech solutions like vertical farming and smart farming.'),
  ('22000000-0000-4000-8000-00000000001e', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 3, 'multiple_choice', 'Which environmental concern was a result of the Green Revolution?', 'Section B mentions: "...created environmental concerns, such as soil depletion and water pollution."'),
  ('22000000-0000-4000-8000-00000000001f', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 4, 'multiple_choice', 'What is one way smart farming increases efficiency?', 'Section C states smart farming uses sensors, drones, and AI to monitor soil moisture and crop health, reducing waste.'),
  ('22000000-0000-4000-8000-000000000020', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 5, 'multiple_choice', 'How much less water does vertical farming use?', 'Section C states: "using 95% less water and no soil."'),
  ('22000000-0000-4000-8000-000000000021', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 6, 'multiple_choice', 'What transition marked the birth of agriculture?', 'Section A: "transition marked the birth of agriculture, allowing human populations to grow..."'),
  ('22000000-0000-4000-8000-000000000022', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 7, 'multiple_choice', 'The Neolithic Revolution caused humans to:', 'Section A: "when people began settling down to cultivate crops..."'),
  ('22000000-0000-4000-8000-000000000023', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 8, 'multiple_choice', 'Which inputs significantly increased yields in the 20th century?', 'Section B: "The introduction of synthetic chemical fertilizers and advanced machinery..."'),
  ('22000000-0000-4000-8000-000000000024', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 9, 'multiple_choice', 'The Green Revolution is credited with saving millions from:', 'Section B: "This Green Revolution saved millions from starvation..."'),
  ('22000000-0000-4000-8000-000000000025', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 10, 'multiple_choice', 'Vertical farming grows crops in:', 'Section C: "Vertical farming grows crops in stacked layers indoors..."'),
  ('22000000-0000-4000-8000-000000000026', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 11, 'multiple_choice', 'What technology monitors soil moisture in smart farming?', 'Section C: "Smart farming uses sensors, drones, and AI..."'),
  ('22000000-0000-4000-8000-000000000027', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 12, 'multiple_choice', 'The main benefit of AI in agriculture is:', 'Section C: "...monitoring soil moisture and crop health, reducing waste..."'),
  ('22000000-0000-4000-8000-000000000028', '20000000-0000-4000-8000-000000000013', 'Questions 30-40', 13, 'multiple_choice', 'Nomadic hunter-gatherers lived by:', 'Section A: "For thousands of years, humans lived as nomadic hunter-gatherers."')
on conflict (id) do update set
  question_group = excluded.question_group,
  order_index = excluded.order_index,
  question_type = excluded.question_type,
  prompt = excluded.prompt,
  explanation = excluded.explanation;


-- 6. Insert Question Options
insert into public.reading_question_options (id, question_id, option_key, option_text, order_index) values
  -- Passage 1 options
  ('23000000-0000-4000-8000-000000000001', '22000000-0000-4000-8000-000000000001', 'A', 'TRUE', 0),
  ('23000000-0000-4000-8000-000000000002', '22000000-0000-4000-8000-000000000001', 'B', 'FALSE', 1),
  ('23000000-0000-4000-8000-000000000003', '22000000-0000-4000-8000-000000000001', 'C', 'NOT GIVEN', 2),

  ('23000000-0000-4000-8000-000000000004', '22000000-0000-4000-8000-000000000002', 'A', 'TRUE', 0),
  ('23000000-0000-4000-8000-000000000005', '22000000-0000-4000-8000-000000000002', 'B', 'FALSE', 1),
  ('23000000-0000-4000-8000-000000000006', '22000000-0000-4000-8000-000000000002', 'C', 'NOT GIVEN', 2),

  ('23000000-0000-4000-8000-000000000007', '22000000-0000-4000-8000-000000000003', 'A', 'TRUE', 0),
  ('23000000-0000-4000-8000-000000000008', '22000000-0000-4000-8000-000000000003', 'B', 'FALSE', 1),
  ('23000000-0000-4000-8000-000000000009', '22000000-0000-4000-8000-000000000003', 'C', 'NOT GIVEN', 2),

  ('23000000-0000-4000-8000-00000000000a', '22000000-0000-4000-8000-000000000004', 'A', 'TRUE', 0),
  ('23000000-0000-4000-8000-00000000000b', '22000000-0000-4000-8000-000000000004', 'B', 'FALSE', 1),
  ('23000000-0000-4000-8000-00000000000c', '22000000-0000-4000-8000-000000000004', 'C', 'NOT GIVEN', 2),

  ('23000000-0000-4000-8000-00000000000d', '22000000-0000-4000-8000-000000000005', 'A', 'TRUE', 0),
  ('23000000-0000-4000-8000-00000000000e', '22000000-0000-4000-8000-000000000005', 'B', 'FALSE', 1),
  ('23000000-0000-4000-8000-00000000000f', '22000000-0000-4000-8000-000000000005', 'C', 'NOT GIVEN', 2),

  ('23000000-0000-4000-8000-000000000010', '22000000-0000-4000-8000-000000000006', 'A', 'Memory consolidation and waste clearing', 0),
  ('23000000-0000-4000-8000-000000000011', '22000000-0000-4000-8000-000000000006', 'B', 'Digesting heavy metabolic foods', 1),
  ('23000000-0000-4000-8000-000000000012', '22000000-0000-4000-8000-000000000006', 'C', 'Staying awake for ocean floating', 2),
  ('23000000-0000-4000-8000-000000000013', '22000000-0000-4000-8000-000000000006', 'D', 'Allowing deep sleep during REM', 3),

  ('23000000-0000-4000-8000-000000000014', '22000000-0000-4000-8000-000000000007', 'A', 'The hippocampus', 0),
  ('23000000-0000-4000-8000-000000000015', '22000000-0000-4000-8000-000000000007', 'B', 'The neocortex', 1),
  ('23000000-0000-4000-8000-000000000016', '22000000-0000-4000-8000-000000000007', 'C', 'The cerebellum', 2),
  ('23000000-0000-4000-8000-000000000017', '22000000-0000-4000-8000-000000000007', 'D', 'The frontal lobe', 3),

  ('23000000-0000-4000-8000-000000000018', '22000000-0000-4000-8000-000000000008', 'A', 'Neocortex', 0),
  ('23000000-0000-4000-8000-000000000019', '22000000-0000-4000-8000-000000000008', 'B', 'Hippocampus', 1),
  ('23000000-0000-4000-8000-00000000001a', '22000000-0000-4000-8000-000000000008', 'C', 'Medulla', 2),
  ('23000000-0000-4000-8000-00000000001b', '22000000-0000-4000-8000-000000000008', 'D', 'Spinal cord', 3),

  ('23000000-0000-4000-8000-00000000001c', '22000000-0000-4000-8000-000000000009', 'A', 'Making them vulnerable to predators', 0),
  ('23000000-0000-4000-8000-00000000001d', '22000000-0000-4000-8000-000000000009', 'B', 'Requiring excessive energy intake', 1),
  ('23000000-0000-4000-8000-00000000001e', '22000000-0000-4000-8000-000000000009', 'C', 'Limiting their learning capacity', 2),
  ('23000000-0000-4000-8000-00000000001f', '22000000-0000-4000-8000-000000000009', 'D', 'Reducing their overall lifespan', 3),

  ('23000000-0000-4000-8000-000000000020', '22000000-0000-4000-8000-00000000000a', 'A', 'Dolphins', 0),
  ('23000000-0000-4000-8000-000000000021', '22000000-0000-4000-8000-00000000000a', 'B', 'Worms', 1),
  ('23000000-0000-4000-8000-000000000022', '22000000-0000-4000-8000-00000000000a', 'C', 'Insects', 2),
  ('23000000-0000-4000-8000-000000000023', '22000000-0000-4000-8000-00000000000a', 'D', 'Chimpanzees', 3),

  ('23000000-0000-4000-8000-000000000024', '22000000-0000-4000-8000-00000000000b', 'A', 'Because it resembles states of sleep', 0),
  ('23000000-0000-4000-8000-000000000025', '22000000-0000-4000-8000-00000000000b', 'B', 'To conserve warm blooded temperatures', 1),
  ('23000000-0000-4000-8000-000000000026', '22000000-0000-4000-8000-00000000000b', 'C', 'To digest high-calorie prey', 2),
  ('23000000-0000-4000-8000-000000000027', '22000000-0000-4000-8000-00000000000b', 'D', 'To avoid cold air conditions', 3),

  ('23000000-0000-4000-8000-000000000028', '22000000-0000-4000-8000-00000000000c', 'A', 'Learning and retaining new skills becomes difficult', 0),
  ('23000000-0000-4000-8000-000000000029', '22000000-0000-4000-8000-00000000000c', 'B', 'The brain undergoes immediate tissue necrosis', 1),
  ('23000000-0000-4000-8000-00000000002a', '22000000-0000-4000-8000-00000000000c', 'C', 'The animal loses its vision abilities', 2),
  ('23000000-0000-4000-8000-00000000002b', '22000000-0000-4000-8000-00000000000c', 'D', 'The body increases metabolic waste output', 3),

  ('23000000-0000-4000-8000-00000000002c', '22000000-0000-4000-8000-00000000000d', 'A', 'Alert to predators and control breathing', 0),
  ('23000000-0000-4000-8000-00000000002d', '22000000-0000-4000-8000-00000000000d', 'B', 'Active digestion cycles', 1),
  ('23000000-0000-4000-8000-00000000002e', '22000000-0000-4000-8000-00000000000d', 'C', 'Building higher nest structures', 2),
  ('23000000-0000-4000-8000-00000000002f', '22000000-0000-4000-8000-00000000000d', 'D', 'Foraging for ground nuts', 3),

  -- Passage 2 options (Note: summary completion Q14-Q20 do NOT have options)
  ('23000000-0000-4000-8000-000000000030', '22000000-0000-4000-8000-000000000015', 'A', 'Sense of touch', 0),
  ('23000000-0000-4000-8000-000000000031', '22000000-0000-4000-8000-000000000015', 'B', 'Auditory cues', 1),
  ('23000000-0000-4000-8000-000000000032', '22000000-0000-4000-8000-000000000015', 'C', 'Retinal visuals', 2),
  ('23000000-0000-4000-8000-000000000033', '22000000-0000-4000-8000-000000000015', 'D', 'Taste simulations', 3),

  ('23000000-0000-4000-8000-000000000034', '22000000-0000-4000-8000-000000000016', 'A', 'Actuators in controllers or gloves', 0),
  ('23000000-0000-4000-8000-000000000035', '22000000-0000-4000-8000-000000000016', 'B', 'Liquid pressure pumps', 1),
  ('23000000-0000-4000-8000-000000000036', '22000000-0000-4000-8000-000000000016', 'C', 'Friction wheels', 2),
  ('23000000-0000-4000-8000-000000000037', '22000000-0000-4000-8000-000000000016', 'D', 'Thermal heaters', 3),

  ('23000000-0000-4000-8000-000000000038', '22000000-0000-4000-8000-000000000017', 'A', 'Cellphones', 0),
  ('23000000-0000-4000-8000-000000000039', '22000000-0000-4000-8000-000000000017', 'B', 'Desktop mice', 1),
  ('23000000-0000-4000-8000-00000000003a', '22000000-0000-4000-8000-000000000017', 'C', 'VR headsets', 2),
  ('23000000-0000-4000-8000-00000000003b', '22000000-0000-4000-8000-000000000017', 'D', 'Laser pointers', 3),

  ('23000000-0000-4000-8000-00000000003c', '22000000-0000-4000-8000-000000000018', 'A', 'Culinary arts', 0),
  ('23000000-0000-4000-8000-00000000003d', '22000000-0000-4000-8000-000000000018', 'B', 'Medicine', 1),
  ('23000000-0000-4000-8000-00000000003e', '22000000-0000-4000-8000-000000000018', 'C', 'Aviation', 2),
  ('23000000-0000-4000-8000-00000000003f', '22000000-0000-4000-8000-000000000018', 'D', 'Heavy machinery operation', 3),

  ('23000000-0000-4000-8000-000000000040', '22000000-0000-4000-8000-000000000019', 'A', 'Rough stone or soft fabric', 0),
  ('23000000-0000-4000-8000-000000000041', '22000000-0000-4000-8000-000000000019', 'B', 'Gasoline levels', 1),
  ('23000000-0000-4000-8000-000000000042', '22000000-0000-4000-8000-000000000019', 'C', 'Magnetic wavelengths', 2),
  ('23000000-0000-4000-8000-000000000043', '22000000-0000-4000-8000-000000000019', 'D', 'Sound decibels', 3),

  ('23000000-0000-4000-8000-000000000044', '22000000-0000-4000-8000-00000000001a', 'A', 'Complex procedures in a risk-free environment', 0),
  ('23000000-0000-4000-8000-000000000045', '22000000-0000-4000-8000-00000000001a', 'B', 'High-frequency sound notes', 1),
  ('23000000-0000-4000-8000-000000000046', '22000000-0000-4000-8000-00000000001a', 'C', 'Optical illusions', 2),
  ('23000000-0000-4000-8000-000000000047', '22000000-0000-4000-8000-00000000001a', 'D', 'Speech patterns', 3),

  -- Passage 3 options
  ('23000000-0000-4000-8000-000000000048', '22000000-0000-4000-8000-00000000001b', 'i', 'The environmental impact of chemical usage', 0),
  ('23000000-0000-4000-8000-000000000049', '22000000-0000-4000-8000-00000000001b', 'ii', 'The transition from nomadic life to settled farming', 1),
  ('23000000-0000-4000-8000-00000000004a', '22000000-0000-4000-8000-00000000001b', 'iii', 'Advanced technological solutions in indoor agriculture', 2),
  ('23000000-0000-4000-8000-00000000004b', '22000000-0000-4000-8000-00000000001b', 'iv', 'The industrialization of food production', 3),

  ('23000000-0000-4000-8000-00000000004c', '22000000-0000-4000-8000-00000000001c', 'i', 'The environmental impact of chemical usage', 0),
  ('23000000-0000-4000-8000-00000000004d', '22000000-0000-4000-8000-00000000001c', 'ii', 'The transition from nomadic life to settled farming', 1),
  ('23000000-0000-4000-8000-00000000004e', '22000000-0000-4000-8000-00000000001c', 'iii', 'Advanced technological solutions in indoor agriculture', 2),
  ('23000000-0000-4000-8000-00000000004f', '22000000-0000-4000-8000-00000000001c', 'iv', 'The industrialization of food production', 3),

  ('23000000-0000-4000-8000-000000000050', '22000000-0000-4000-8000-00000000001d', 'i', 'The environmental impact of chemical usage', 0),
  ('23000000-0000-4000-8000-000000000051', '22000000-0000-4000-8000-00000000001d', 'ii', 'The transition from nomadic life to settled farming', 1),
  ('23000000-0000-4000-8000-000000000052', '22000000-0000-4000-8000-00000000001d', 'iii', 'Advanced technological solutions in indoor agriculture', 2),
  ('23000000-0000-4000-8000-000000000053', '22000000-0000-4000-8000-00000000001d', 'iv', 'The industrialization of food production', 3),

  ('23000000-0000-4000-8000-000000000054', '22000000-0000-4000-8000-00000000001e', 'A', 'Soil depletion and water pollution', 0),
  ('23000000-0000-4000-8000-000000000055', '22000000-0000-4000-8000-00000000001e', 'B', 'Reduced crop space', 1),
  ('23000000-0000-4000-8000-000000000056', '22000000-0000-4000-8000-00000000001e', 'C', 'Increased reliance on nomadic life', 2),
  ('23000000-0000-4000-8000-000000000057', '22000000-0000-4000-8000-00000000001e', 'D', 'Excessive rainfall in crop zones', 3),

  ('23000000-0000-4000-8000-000000000058', '22000000-0000-4000-8000-00000000001f', 'A', 'By utilizing sensors and AI to monitor crop health and moisture', 0),
  ('23000000-0000-4000-8000-000000000059', '22000000-0000-4000-8000-00000000001f', 'B', 'By planting traditional seeds in stacked layers', 1),
  ('23000000-0000-4000-8000-00000000005a', '22000000-0000-4000-8000-00000000001f', 'C', 'By returning to hand-tool harvesting methods', 2),
  ('23000000-0000-4000-8000-00000000005b', '22000000-0000-4000-8000-00000000001f', 'D', 'By flooding crops to ensure hydration', 3),

  ('23000000-0000-4000-8000-00000000005c', '22000000-0000-4000-8000-000000000020', 'A', '95%', 0),
  ('23000000-0000-4000-8000-00000000005d', '22000000-0000-4000-8000-000000000020', 'B', '50%', 1),
  ('23000000-0000-4000-8000-00000000005e', '22000000-0000-4000-8000-000000000020', 'C', '10%', 2),
  ('23000000-0000-4000-8000-00000000005f', '22000000-0000-4000-8000-000000000020', 'D', '0%', 3),

  ('23000000-0000-4000-8000-000000000060', '22000000-0000-4000-8000-000000000021', 'A', 'The Neolithic Revolution', 0),
  ('23000000-0000-4000-8000-000000000061', '22000000-0000-4000-8000-000000000021', 'B', 'The Industrial Revolution', 1),
  ('23000000-0000-4000-8000-000000000062', '22000000-0000-4000-8000-000000000021', 'C', 'The Green Revolution', 2),
  ('23000000-0000-4000-8000-000000000063', '22000000-0000-4000-8000-000000000021', 'D', 'The Smart Revolution', 3),

  ('23000000-0000-4000-8000-000000000064', '22000000-0000-4000-8000-000000000022', 'A', 'Cultivate crops and domesticate animals', 0),
  ('23000000-0000-4000-8000-000000000065', '22000000-0000-4000-8000-000000000022', 'B', 'Travel as nomads continuously', 1),
  ('23000000-0000-4000-8000-000000000066', '22000000-0000-4000-8000-000000000022', 'C', 'Cease population growth entirely', 2),
  ('23000000-0000-4000-8000-000000000067', '22000000-0000-4000-8000-000000000022', 'D', 'Live in isolation from one another', 3),

  ('23000000-0000-4000-8000-000000000068', '22000000-0000-4000-8000-000000000023', 'A', '20th century', 0),
  ('23000000-0000-4000-8000-000000000069', '22000000-0000-4000-8000-000000000023', 'B', '19th century', 1),
  ('23000000-0000-4000-8000-00000000006a', '22000000-0000-4000-8000-000000000023', 'C', '21st century', 2),
  ('23000000-0000-4000-8000-00000000006b', '22000000-0000-4000-8000-000000000023', 'D', '18th century', 3),

  ('23000000-0000-4000-8000-00000000006c', '22000000-0000-4000-8000-000000000024', 'A', 'Starvation', 0),
  ('23000000-0000-4000-8000-00000000006d', '22000000-0000-4000-8000-000000000024', 'B', 'Pest outbreaks', 1),
  ('23000000-0000-4000-8000-00000000006e', '22000000-0000-4000-8000-000000000024', 'C', 'Nomadic displacement', 2),
  ('23000000-0000-4000-8000-00000000006f', '22000000-0000-4000-8000-000000000024', 'D', 'Flooding risks', 3),

  ('23000000-0000-4000-8000-000000000070', '22000000-0000-4000-8000-000000000025', 'A', 'Stacked layers indoors', 0),
  ('23000000-0000-4000-8000-000000000071', '22000000-0000-4000-8000-000000000025', 'B', 'Sandy desert patches', 1),
  ('23000000-0000-4000-8000-000000000072', '22000000-0000-4000-8000-000000000025', 'C', 'Subterranean tunnels', 2),
  ('23000000-0000-4000-8000-000000000073', '22000000-0000-4000-8000-000000000025', 'D', 'Aquatic open bays', 3),

  ('23000000-0000-4000-8000-000000000074', '22000000-0000-4000-8000-000000000026', 'A', 'Sensors, drones, and artificial intelligence', 0),
  ('23000000-0000-4000-8000-000000000075', '22000000-0000-4000-8000-000000000026', 'B', 'Handwritten logs', 1),
  ('23000000-0000-4000-8000-000000000076', '22000000-0000-4000-8000-000000000026', 'C', 'Traditional water scopes', 2),
  ('23000000-0000-4000-8000-000000000077', '22000000-0000-4000-8000-000000000026', 'D', 'Mechanical wind dials', 3),

  ('23000000-0000-4000-8000-000000000078', '22000000-0000-4000-8000-000000000027', 'A', 'Reduce waste and maximize efficiency', 0),
  ('23000000-0000-4000-8000-000000000079', '22000000-0000-4000-8000-000000000027', 'B', 'Replace manual machinery entirely', 1),
  ('23000000-0000-4000-8000-00000000007a', '22000000-0000-4000-8000-000000000027', 'C', 'Double crop sizes artificially', 2),
  ('23000000-0000-4000-8000-00000000007b', '22000000-0000-4000-8000-000000000027', 'D', 'Increase soil toxicity rates', 3),

  ('23000000-0000-4000-8000-00000000007c', '22000000-0000-4000-8000-000000000028', 'A', 'Nomadic hunter-gatherers', 0),
  ('23000000-0000-4000-8000-00000000007d', '22000000-0000-4000-8000-000000000028', 'B', 'Factory workers', 1),
  ('23000000-0000-4000-8000-00000000007e', '22000000-0000-4000-8000-000000000028', 'C', 'Sailing explorers', 2),
  ('23000000-0000-4000-8000-00000000007f', '22000000-0000-4000-8000-000000000028', 'D', 'Urban office managers', 3)
on conflict (id) do update set
  option_key = excluded.option_key,
  option_text = excluded.option_text,
  order_index = excluded.order_index;


-- 7. Insert Correct Answers
insert into public.reading_question_answers (id, question_id, answer_text) values
  -- Passage 1 Answers
  ('24000000-0000-4000-8000-000000000001', '22000000-0000-4000-8000-000000000001', 'A'),
  ('24000000-0000-4000-8000-000000000002', '22000000-0000-4000-8000-000000000002', 'B'),
  ('24000000-0000-4000-8000-000000000003', '22000000-0000-4000-8000-000000000003', 'A'),
  ('24000000-0000-4000-8000-000000000004', '22000000-0000-4000-8000-000000000004', 'C'),
  ('24000000-0000-4000-8000-000000000005', '22000000-0000-4000-8000-000000000005', 'B'),
  ('24000000-0000-4000-8000-000000000006', '22000000-0000-4000-8000-000000000006', 'A'),
  ('24000000-0000-4000-8000-000000000007', '22000000-0000-4000-8000-000000000007', 'A'),
  ('24000000-0000-4000-8000-000000000008', '22000000-0000-4000-8000-000000000008', 'A'),
  ('24000000-0000-4000-8000-000000000009', '22000000-0000-4000-8000-000000000009', 'A'),
  ('24000000-0000-4000-8000-00000000000a', '22000000-0000-4000-8000-00000000000a', 'A'),
  ('24000000-0000-4000-8000-00000000000b', '22000000-0000-4000-8000-00000000000b', 'A'),
  ('24000000-0000-4000-8000-00000000000c', '22000000-0000-4000-8000-00000000000c', 'A'),
  ('24000000-0000-4000-8000-00000000000d', '22000000-0000-4000-8000-00000000000d', 'A'),

  -- Passage 2 Answers
  ('24000000-0000-4000-8000-00000000000e', '22000000-0000-4000-8000-00000000000e', 'vibrations'),
  ('24000000-0000-4000-8000-00000000000f', '22000000-0000-4000-8000-00000000000f', 'resistance'),
  ('24000000-0000-4000-8000-000000000010', '22000000-0000-4000-8000-000000000010', 'procedures'),
  ('24000000-0000-4000-8000-000000000011', '22000000-0000-4000-8000-000000000011', 'vibrations'),
  ('24000000-0000-4000-8000-000000000012', '22000000-0000-4000-8000-000000000012', 'stone'),
  ('24000000-0000-4000-8000-000000000013', '22000000-0000-4000-8000-000000000013', 'force'),
  ('24000000-0000-4000-8000-000000000014', '22000000-0000-4000-8000-000000000014', 'damaged'),
  ('24000000-0000-4000-8000-000000000015', '22000000-0000-4000-8000-000000000015', 'A'),
  ('24000000-0000-4000-8000-000000000016', '22000000-0000-4000-8000-000000000016', 'A'),
  ('24000000-0000-4000-8000-000000000017', '22000000-0000-4000-8000-000000000017', 'A'),
  ('24000000-0000-4000-8000-000000000018', '22000000-0000-4000-8000-000000000018', 'A'),
  ('24000000-0000-4000-8000-000000000019', '22000000-0000-4000-8000-000000000019', 'A'),
  ('24000000-0000-4000-8000-00000000001a', '22000000-0000-4000-8000-00000000001a', 'A'),

  -- Passage 3 Answers
  ('24000000-0000-4000-8000-00000000001b', '22000000-0000-4000-8000-00000000001b', 'ii'),
  ('24000000-0000-4000-8000-00000000001c', '22000000-0000-4000-8000-00000000001c', 'iv'),
  ('24000000-0000-4000-8000-00000000001d', '22000000-0000-4000-8000-00000000001d', 'iii'),
  ('24000000-0000-4000-8000-00000000001e', '22000000-0000-4000-8000-00000000001e', 'A'),
  ('24000000-0000-4000-8000-00000000001f', '22000000-0000-4000-8000-00000000001f', 'A'),
  ('24000000-0000-4000-8000-000000000020', '22000000-0000-4000-8000-000000000020', 'A'),
  ('24000000-0000-4000-8000-000000000021', '22000000-0000-4000-8000-000000000021', 'A'),
  ('24000000-0000-4000-8000-000000000022', '22000000-0000-4000-8000-000000000022', 'A'),
  ('24000000-0000-4000-8000-000000000023', '22000000-0000-4000-8000-000000000023', 'A'),
  ('24000000-0000-4000-8000-000000000024', '22000000-0000-4000-8000-000000000024', 'A'),
  ('24000000-0000-4000-8000-000000000025', '22000000-0000-4000-8000-000000000025', 'A'),
  ('24000000-0000-4000-8000-000000000026', '22000000-0000-4000-8000-000000000026', 'A'),
  ('24000000-0000-4000-8000-000000000027', '22000000-0000-4000-8000-000000000027', 'A'),
  ('24000000-0000-4000-8000-000000000028', '22000000-0000-4000-8000-000000000028', 'A')
on conflict (id) do update set answer_text = excluded.answer_text;
