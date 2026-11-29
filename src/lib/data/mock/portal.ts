import type { Announcement, LibraryItem, StudyAbroadFile } from '@/lib/types';

/**
 * Student-portal mock content. Library documents are course material, so they stay in English
 * (the language being learnt); every interface string lives in the message files.
 * TODO: replace with Supabase tables (library_items, announcements, abroad_files).
 */

export const LIBRARY: LibraryItem[] = [
  {
    id: 'lib-workbook-5',
    groupId: 'g3',
    title: 'Workbook B1 — Unit 5',
    type: 'pdf',
    pages: 24,
    sizeMB: 2.1,
    level: 'B1',
    addedAt: '2026-11-25',
    subtitle: 'Getting around: travel and transport',
    sample: [
      {
        heading: '5.1 — Asking for directions',
        paragraphs: [
          'When you travel, you often need to ask for help. Polite questions start with "Excuse me" and use "could" or "would" to sound friendly.',
          'Listen to the dialogue and complete the sentences with the words from the box.',
        ],
        list: [
          'Excuse me, could you tell me where the station is?',
          'Go straight on and take the second left.',
          'It’s about a ten-minute walk from here.',
        ],
      },
      {
        heading: '5.2 — Practice',
        paragraphs: [
          'Work with a partner. Student A is a tourist, Student B lives in the city. Use the map on page 7 and take turns asking for three different places.',
          'Remember: we say "on the left", "at the corner" and "opposite the bank".',
        ],
      },
    ],
  },
  {
    id: 'lib-grammar',
    groupId: 'g3',
    title: 'Grammar essentials B1',
    type: 'book',
    pages: 148,
    sizeMB: 9.4,
    level: 'B1',
    addedAt: '2026-10-04',
    subtitle: 'Tenses, conditionals and reported speech',
    sample: [
      {
        heading: 'Unit 12 — The present perfect',
        paragraphs: [
          'We use the present perfect to talk about experiences in our life, without saying exactly when they happened.',
          'Form: have / has + past participle.',
        ],
        list: [
          'I have visited London twice.',
          'She has never tried sushi.',
          'Have you ever studied abroad?',
        ],
      },
      {
        heading: 'Present perfect or past simple?',
        paragraphs: [
          'If we say when something happened, we use the past simple: "I visited London in 2024."',
          'Time words such as ever, never, already and yet usually go with the present perfect.',
        ],
      },
    ],
  },
  {
    id: 'lib-listening',
    groupId: 'g3',
    title: 'Listening scripts — Units 1–6',
    type: 'pdf',
    pages: 32,
    sizeMB: 1.4,
    level: 'B1',
    addedAt: '2026-11-18',
    subtitle: 'Transcripts of every audio track',
    sample: [
      {
        heading: 'Track 5.2 — At the ticket office',
        paragraphs: [
          'Clerk: Good morning. Where would you like to go?',
          'Passenger: A return ticket to Oxford, please. What time is the next train?',
          'Clerk: There’s one at 10:15 from platform four. It takes about an hour.',
        ],
      },
      {
        heading: 'Track 5.3 — Lost luggage',
        paragraphs: [
          'Officer: Can you describe your suitcase?',
          'Traveller: It’s a large blue one with a black handle and a yellow tag on it.',
          'Officer: Thank you. We’ll call you as soon as it arrives.',
        ],
      },
    ],
  },
  {
    id: 'lib-vocab-travel',
    groupId: 'g3',
    title: 'Vocabulary list — Travel',
    type: 'pdf',
    pages: 6,
    sizeMB: 0.4,
    level: 'B1',
    addedAt: '2026-11-26',
    subtitle: '80 words and expressions for your next trip',
    sample: [
      {
        heading: 'At the airport',
        paragraphs: ['Learn these words before the speaking test of Unit 5.'],
        list: [
          'boarding pass — the card you need to get on the plane',
          'check in — to show your ticket and leave your bags',
          'delay — when a flight leaves later than planned',
          'gate — the door where you board the plane',
        ],
      },
      {
        heading: 'Useful phrases',
        paragraphs: ['Use them in the role-play with your partner.'],
        list: [
          'I’d like a window seat, please.',
          'How long is the stopover?',
          'Is breakfast included?',
        ],
      },
    ],
  },
  {
    id: 'lib-reader',
    groupId: 'g3',
    title: 'The Lost City — graded reader',
    type: 'book',
    pages: 64,
    sizeMB: 5.2,
    level: 'B1',
    addedAt: '2026-09-28',
    subtitle: 'A story in eight short chapters',
    sample: [
      {
        heading: 'Chapter 1 — The map',
        paragraphs: [
          'Sara found the old map on a rainy afternoon, between the pages of her grandfather’s favourite book.',
          'It showed a city in the mountains that no one in the village had ever heard of. At the bottom, someone had written a date: 12 May 1952.',
        ],
      },
      {
        heading: 'Chapter 1 (continued)',
        paragraphs: [
          '"Where did you get this?" asked her brother, looking over her shoulder.',
          'Sara didn’t answer. She was already thinking about the long road to the mountains.',
        ],
      },
    ],
  },
  {
    id: 'lib-exam-prep',
    groupId: 'g3',
    title: 'B1 exam practice — Test 1',
    type: 'pdf',
    pages: 18,
    sizeMB: 1.8,
    level: 'B1',
    addedAt: '2026-11-12',
    subtitle: 'Reading, writing, listening and speaking',
    sample: [
      {
        heading: 'Reading — Part 1',
        paragraphs: [
          'Read the five short messages. For each one, choose the sentence that best explains what it says.',
          'You have 15 minutes for this part.',
        ],
      },
      {
        heading: 'Writing — Part 2',
        paragraphs: [
          'Your English friend wants to visit Algeria next summer. Write an email of about 100 words.',
        ],
        list: [
          'say which city they should visit',
          'explain what they can do there',
          'give one piece of advice',
        ],
      },
    ],
  },
  {
    id: 'lib-speaking',
    groupId: 'g3',
    title: 'Speaking cards — Unit 5',
    type: 'pdf',
    pages: 8,
    sizeMB: 0.7,
    level: 'B1',
    addedAt: '2026-11-21',
    subtitle: 'Questions for the speaking club',
    sample: [
      {
        heading: 'Card A — Holidays',
        paragraphs: ['Talk for one minute. Your partner asks two follow-up questions.'],
        list: [
          'Describe the best trip you have ever taken.',
          'Would you rather travel by plane or by train? Why?',
        ],
      },
      {
        heading: 'Card B — Living abroad',
        paragraphs: ['Talk for one minute, then compare your ideas.'],
        list: ['What would you miss most about home?', 'Which country would you like to study in?'],
      },
    ],
  },
];

export const ANNOUNCEMENTS: Announcement[] = [
  { id: 'exam', date: '2026-11-27', read: false },
  { id: 'speakingClub', date: '2026-11-25', read: false },
  { id: 'holiday', date: '2026-11-19', read: true },
  { id: 'books', date: '2026-11-10', read: true },
];

export const ABROAD_FILES: StudyAbroadFile[] = [
  {
    id: 'sa1',
    firstName: 'Karim',
    lastName: 'Mansouri',
    destination: 'france',
    route: { from: 'ALG', to: 'PAR' },
    intake: '2027-09',
    steps: [
      {
        id: 'orientation',
        status: 'done',
        items: [
          { id: 'meeting', date: '2026-09-14', done: true },
          { id: 'shortlist', date: '2026-09-21', done: true },
        ],
      },
      {
        id: 'file',
        status: 'done',
        items: [
          { id: 'campus', date: '2026-10-08', done: true },
          { id: 'cv', date: '2026-10-15', done: true },
          { id: 'fee', date: '2026-10-20', done: true },
        ],
      },
      {
        id: 'applications',
        status: 'current',
        items: [
          { id: 'submitted', date: '2026-11-16', done: true },
          { id: 'documents', date: null, done: false },
          { id: 'interview', date: '2027-01-15', done: false },
        ],
      },
      {
        id: 'visa',
        status: 'upcoming',
        items: [
          { id: 'appointment', date: null, done: false },
          { id: 'housing', date: null, done: false },
        ],
      },
    ],
    documents: [
      { id: 'passport', status: 'validated' },
      { id: 'bac', status: 'validated' },
      { id: 'transcripts', status: 'validated' },
      { id: 'motivation', status: 'review' },
      { id: 'translations', status: 'missing' },
      { id: 'languageCert', status: 'missing' },
    ],
    advisor: { firstName: 'Lina', lastName: 'Hadjadj' },
    nextAppointment: { date: '2026-12-02', time: '10:30' },
    messages: [
      { id: 'm1', from: 'advisor', at: '2026-11-26T09:12:00', textKey: 'm1' },
      { id: 'm2', from: 'student', at: '2026-11-26T11:40:00', textKey: 'm2' },
      { id: 'm3', from: 'advisor', at: '2026-11-27T16:05:00', textKey: 'm3' },
      { id: 'm4', from: 'student', at: '2026-11-27T18:22:00', textKey: 'm4' },
    ],
  },
];
