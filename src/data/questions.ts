import { AcademicSubjectId, ProgressState, QuizQuestion } from '../types';

export const QUESTION_BANK: QuizQuestion[] = [
  // ================= HINDI QUESTIONS =================
  {
    id: 'q-hi-1',
    subjectId: 'hindi',
    topicId: 'hindi-swar',
    difficulty: 1,
    type: 'picture',
    prompt: { en: 'Which picture starts with "आ"?', hi: '"आ" से शुरू होने वाला चित्र चुनें:' },
    speechPrompt: { en: 'Which picture starts with Aa?', hi: 'आ से कौन-सा चित्र शुरू होता है?' },
    options: [
      { id: 'a', label: 'आम', labelHi: 'आम', emoji: '🥭' },
      { id: 'b', label: 'उल्लू', labelHi: 'उल्लू', emoji: '🦉' },
      { id: 'c', label: 'कमल', labelHi: 'कमल', emoji: '🪷' },
      { id: 'd', label: 'मछली', labelHi: 'मछली', emoji: '🐟' },
    ],
    correctOptionId: 'a',
    examTag: 'term1',
  },
  {
    id: 'q-hi-2',
    subjectId: 'hindi',
    topicId: 'hindi-swar',
    difficulty: 1,
    type: 'fill-blank',
    prompt: { en: 'Fill the missing Hindi Swar:', hi: 'खाली जगह में सही स्वर भरें:' },
    speechPrompt: { en: 'What comes between A and I?', hi: 'अ और इ के बीच कौन-सा स्वर आता है?' },
    blankDisplay: 'अ , ___ , इ , ई',
    options: [
      { id: 'a', label: 'आ' },
      { id: 'b', label: 'उ' },
      { id: 'c', label: 'ए' },
      { id: 'd', label: 'ओ' },
    ],
    correctOptionId: 'a',
    examTag: 'term1',
  },
  {
    id: 'q-hi-3',
    subjectId: 'hindi',
    topicId: 'hindi-vyanjan',
    difficulty: 1,
    type: 'picture',
    prompt: { en: 'Tap the picture for "प से पतंग":', hi: '"प से पतंग" का चित्र चुनें:' },
    speechPrompt: { en: 'Find Patang, Kite.', hi: 'प से पतंग का चित्र दबाएँ।' },
    options: [
      { id: 'a', label: 'घर', emoji: '🏠' },
      { id: 'b', label: 'पतंग', emoji: '🪁' },
      { id: 'c', label: 'टमाटर', emoji: '🍅' },
      { id: 'd', label: 'हाथी', emoji: '🐘' },
    ],
    correctOptionId: 'b',
    examTag: 'term1',
  },
  {
    id: 'q-hi-4',
    subjectId: 'hindi',
    topicId: 'hindi-words',
    difficulty: 2,
    type: 'match',
    prompt: { en: 'Match the Hindi words with pictures:', hi: 'हिंदी शब्दों का चित्रों से मिलान करें:' },
    speechPrompt: { en: 'Match each Hindi word with its picture.', hi: 'सही शब्द को उसके चित्र से मिलाएँ।' },
    matchPairs: [
      { id: 'p1', left: 'घर', right: '🏠' },
      { id: 'p2', left: 'कमल', right: '🪷' },
      { id: 'p3', left: 'फल', right: '🍎' },
    ],
    examTag: 'term1',
  },
  {
    id: 'q-hi-5',
    subjectId: 'hindi',
    topicId: 'hindi-matra',
    difficulty: 2,
    type: 'mcq',
    prompt: { en: 'Which word has "आ की मात्रा (ा)"?', hi: 'किस शब्द में "आ की मात्रा (ा)" लगी है?' },
    speechPrompt: { en: 'Which word has Aa ki matra?', hi: 'किस शब्द में आ की मात्रा लगी है?' },
    visualEmoji: '🥭',
    options: [
      { id: 'a', label: 'कमल' },
      { id: 'b', label: 'राजा' },
      { id: 'c', label: 'नल' },
      { id: 'd', label: 'घर' },
    ],
    correctOptionId: 'b',
    examTag: 'term2',
  },
  {
    id: 'q-hi-6',
    subjectId: 'hindi',
    topicId: 'hindi-matra',
    difficulty: 2,
    type: 'fill-blank',
    prompt: { en: 'Complete the word for 🌹 (Gulaab):', hi: '🌹 गुलाब शब्द पूरा करें:' },
    speechPrompt: { en: 'Complete the word Gulaab.', hi: 'गुलाब शब्द पूरा करें।' },
    visualEmoji: '🌹',
    blankDisplay: 'गु + ___ + ब',
    options: [
      { id: 'a', label: 'ला' },
      { id: 'b', label: 'का' },
      { id: 'c', label: 'मा' },
      { id: 'd', label: 'पा' },
    ],
    correctOptionId: 'a',
    examTag: 'term2',
  },
  {
    id: 'q-hi-7',
    subjectId: 'hindi',
    topicId: 'hindi-ginti',
    difficulty: 1,
    type: 'count',
    prompt: { en: 'Count the mangoes in Hindi:', hi: 'आम गिनो और सही हिंदी संख्या चुनें:' },
    speechPrompt: { en: 'Count the mangoes in Hindi.', hi: 'कितने आम हैं? गिनकर बताओ।' },
    countEmoji: '🥭',
    countTarget: 5,
    options: [
      { id: 'a', label: '३ (तीन)' },
      { id: 'b', label: '५ (पाँच)' },
      { id: 'c', label: '७ (सात)' },
      { id: 'd', label: '२ (दो)' },
    ],
    correctOptionId: 'b',
    examTag: 'term2',
  },
  {
    id: 'q-hi-8',
    subjectId: 'hindi',
    topicId: 'hindi-vocab',
    difficulty: 3,
    type: 'drag-order',
    prompt: { en: 'Tap words in order to make a Hindi sentence:', hi: 'सही क्रम में शब्द चुनकर वाक्य बनाएँ:' },
    speechPrompt: { en: 'Make the sentence: Yeh ghar hai.', hi: 'वाक्य बनाएँ: यह घर है।' },
    orderItems: ['यह', 'घर', 'है।'],
    examTag: 'final',
  },

  // ================= ENGLISH QUESTIONS =================
  {
    id: 'q-en-1',
    subjectId: 'english',
    topicId: 'english-az',
    difficulty: 1,
    type: 'picture',
    prompt: { en: 'Tap the picture that starts with "M":', hi: '"M" से शुरू होने वाला चित्र चुनें:' },
    speechPrompt: { en: 'Which picture starts with M?', hi: 'M से शुरू होने वाला चित्र चुनें।' },
    options: [
      { id: 'a', label: 'Apple', labelHi: 'सेब', emoji: '🍎' },
      { id: 'b', label: 'Mango', labelHi: 'आम', emoji: '🥭' },
      { id: 'c', label: 'Cat', labelHi: 'बिल्ली', emoji: '🐱' },
      { id: 'd', label: 'Ball', labelHi: 'गेंद', emoji: '⚽' },
    ],
    correctOptionId: 'b',
    examTag: 'term1',
  },
  {
    id: 'q-en-2',
    subjectId: 'english',
    topicId: 'english-vowels',
    difficulty: 1,
    type: 'mcq',
    prompt: { en: 'Which letter is a VOWEL?', hi: 'इनमें से कौन-सा अक्षर Vowel (स्वर) है?' },
    speechPrompt: { en: 'Which letter is a vowel?', hi: 'इनमें से कौन-सा अक्षर वॉवेल है?' },
    options: [
      { id: 'a', label: 'B' },
      { id: 'b', label: 'E' },
      { id: 'c', label: 'K' },
      { id: 'd', label: 'T' },
    ],
    correctOptionId: 'b',
    examTag: 'term1',
  },
  {
    id: 'q-en-3',
    subjectId: 'english',
    topicId: 'english-words',
    difficulty: 1,
    type: 'fill-blank',
    prompt: { en: 'Fill in the missing letter for ☀️:', hi: '☀️ सूरज (SUN) का खाली अक्षर भरें:' },
    speechPrompt: { en: 'Fill in the missing letter for Sun.', hi: 'सन शब्द का खाली अक्षर भरें।' },
    visualEmoji: '☀️',
    blankDisplay: 'S _ N',
    options: [
      { id: 'a', label: 'U' },
      { id: 'b', label: 'O' },
      { id: 'c', label: 'E' },
      { id: 'd', label: 'I' },
    ],
    correctOptionId: 'a',
    examTag: 'term1',
  },
  {
    id: 'q-en-4',
    subjectId: 'english',
    topicId: 'english-opposites',
    difficulty: 2,
    type: 'match',
    prompt: { en: 'Match the Opposites:', hi: 'विलोम शब्दों का मिलान करें:' },
    speechPrompt: { en: 'Match the opposite words.', hi: 'सही विलोम शब्द मिलाएँ।' },
    matchPairs: [
      { id: 'op1', left: 'Big 🐘', right: 'Small 🐭' },
      { id: 'op2', left: 'Hot ☕', right: 'Cold 🍦' },
      { id: 'op3', left: 'Day ☀️', right: 'Night 🌙' },
    ],
    examTag: 'term2',
  },
  {
    id: 'q-en-5',
    subjectId: 'english',
    topicId: 'english-opposites',
    difficulty: 2,
    type: 'mcq',
    prompt: { en: 'One Cat 🐱 → Many ____ 🐱🐱', hi: 'One Cat → Many ____ चुनें:' },
    speechPrompt: { en: 'One cat. Many what?', hi: 'एक कैट, तो दो क्या होंगे?' },
    options: [
      { id: 'a', label: 'Cat' },
      { id: 'b', label: 'Cats' },
      { id: 'c', label: 'Dogs' },
      { id: 'd', label: 'Bats' },
    ],
    correctOptionId: 'b',
    examTag: 'term2',
  },
  {
    id: 'q-en-6',
    subjectId: 'english',
    topicId: 'english-days',
    difficulty: 2,
    type: 'mcq',
    prompt: { en: 'Which day comes after Monday?', hi: 'Monday के बाद कौन-सा दिन आता है?' },
    speechPrompt: { en: 'Which day comes after Monday?', hi: 'मंडे के बाद कौन-सा दिन आता है?' },
    visualEmoji: '📅',
    options: [
      { id: 'a', label: 'Sunday', labelHi: 'रविवार' },
      { id: 'b', label: 'Tuesday', labelHi: 'मंगलवार' },
      { id: 'c', label: 'Friday', labelHi: 'शुक्रवार' },
      { id: 'd', label: 'Saturday', labelHi: 'शनिवार' },
    ],
    correctOptionId: 'b',
    examTag: 'final',
  },
  {
    id: 'q-en-7',
    subjectId: 'english',
    topicId: 'english-az',
    difficulty: 2,
    type: 'drag-order',
    prompt: { en: 'Put the letters in A–B–C order:', hi: 'अक्षरों को सही A-B-C क्रम में लगाएँ:' },
    speechPrompt: { en: 'Put D, E, F, G in order.', hi: 'अक्षरों को सही क्रम में लगाएँ।' },
    orderItems: ['D', 'E', 'F', 'G'],
    examTag: 'final',
  },

  // ================= MATHS QUESTIONS =================
  {
    id: 'q-ma-1',
    subjectId: 'maths',
    topicId: 'maths-numbers',
    difficulty: 1,
    type: 'count',
    prompt: { en: 'Count the apples:', hi: 'कितने सेब हैं? गिनकर चुनें:' },
    speechPrompt: { en: 'Count the red apples.', hi: 'लाल सेब गिनकर सही संख्या चुनें।' },
    countEmoji: '🍎',
    countTarget: 6,
    options: [
      { id: 'a', label: '5' },
      { id: 'b', label: '6' },
      { id: 'c', label: '7' },
      { id: 'd', label: '4' },
    ],
    correctOptionId: 'b',
    examTag: 'term1',
  },
  {
    id: 'q-ma-2',
    subjectId: 'maths',
    topicId: 'maths-compare',
    difficulty: 1,
    type: 'fill-blank',
    prompt: { en: 'What number comes in between?', hi: 'बीच में कौन-सी संख्या आएगी?' },
    speechPrompt: { en: 'What number comes between 14 and 16?', hi: '14 और 16 के बीच कौन-सी संख्या आती है?' },
    blankDisplay: '14 , ___ , 16',
    options: [
      { id: 'a', label: '13' },
      { id: 'b', label: '15' },
      { id: 'c', label: '17' },
      { id: 'd', label: '12' },
    ],
    correctOptionId: 'b',
    examTag: 'term1',
  },
  {
    id: 'q-ma-3',
    subjectId: 'maths',
    topicId: 'maths-compare',
    difficulty: 2,
    type: 'mcq',
    prompt: { en: 'Choose the right sign: 9 ___ 4', hi: 'सही चिह्न चुनें: 9 ___ 4' },
    speechPrompt: { en: 'Is 9 greater than, less than, or equal to 4?', hi: '9, 4 से बड़ा है या छोटा?' },
    options: [
      { id: 'a', label: '> (Greater)', labelHi: '> (बड़ा है)' },
      { id: 'b', label: '< (Less)', labelHi: '< (छोटा है)' },
      { id: 'c', label: '= (Equal)', labelHi: '= (बराबर है)' },
    ],
    correctOptionId: 'a',
    examTag: 'term1',
  },
  {
    id: 'q-ma-4',
    subjectId: 'maths',
    topicId: 'maths-add-sub',
    difficulty: 1,
    type: 'mcq',
    prompt: { en: 'Add: 3 + 4 = ?', hi: 'जोड़ें: 3 + 4 = ?' },
    speechPrompt: { en: 'What is three plus four?', hi: 'तीन और चार जोड़ने पर कितना होगा?' },
    visualEmoji: '⭐⭐⭐ + ⭐⭐⭐⭐',
    options: [
      { id: 'a', label: '6' },
      { id: 'b', label: '7' },
      { id: 'c', label: '8' },
      { id: 'd', label: '5' },
    ],
    correctOptionId: 'b',
    examTag: 'term2',
  },
  {
    id: 'q-ma-5',
    subjectId: 'maths',
    topicId: 'maths-add-sub',
    difficulty: 2,
    type: 'mcq',
    prompt: { en: 'Subtract: 8 − 3 = ?', hi: 'घटाएँ: 8 − 3 = ?' },
    speechPrompt: { en: 'What is eight minus three?', hi: 'आठ में से तीन घटाने पर कितना बचेगा?' },
    visualEmoji: '🎈',
    options: [
      { id: 'a', label: '4' },
      { id: 'b', label: '5' },
      { id: 'c', label: '6' },
      { id: 'd', label: '3' },
    ],
    correctOptionId: 'b',
    examTag: 'term2',
  },
  {
    id: 'q-ma-6',
    subjectId: 'maths',
    topicId: 'maths-shapes',
    difficulty: 1,
    type: 'picture',
    prompt: { en: 'Which shape is a TRIANGLE (3 sides)?', hi: 'त्रिभुज (3 भुजा वाला आकार) चुनें:' },
    speechPrompt: { en: 'Find the triangle with three sides.', hi: 'त्रिभुज का चित्र चुनें।' },
    options: [
      { id: 'a', label: 'Circle', labelHi: 'गोल', emoji: '⭕' },
      { id: 'b', label: 'Triangle', labelHi: 'त्रिभुज', emoji: '🔺' },
      { id: 'c', label: 'Square', labelHi: 'वर्ग', emoji: '🟦' },
      { id: 'd', label: 'Star', labelHi: 'तारा', emoji: '⭐' },
    ],
    correctOptionId: 'b',
    examTag: 'term2',
  },
  {
    id: 'q-ma-7',
    subjectId: 'maths',
    topicId: 'maths-time-money',
    difficulty: 2,
    type: 'drag-order',
    prompt: { en: 'Arrange from SMALL to BIG (Ascending):', hi: 'छोटे से बड़े क्रम (Ascending) में लगाएँ:' },
    speechPrompt: { en: 'Put the numbers from smallest to biggest.', hi: 'संख्याओं को छोटे से बड़े क्रम में लगाएँ।' },
    orderItems: ['3', '7', '12', '18'],
    examTag: 'final',
  },
  {
    id: 'q-ma-8',
    subjectId: 'maths',
    topicId: 'maths-time-money',
    difficulty: 2,
    type: 'mcq',
    prompt: { en: 'Which coin is worth more?', hi: 'इनमें से किस सिक्के की कीमत सबसे ज़्यादा है?' },
    speechPrompt: { en: 'Which Indian coin is worth more?', hi: 'सबसे बड़ी कीमत का सिक्का चुनें।' },
    visualEmoji: '🪙',
    options: [
      { id: 'a', label: '₹1' },
      { id: 'b', label: '₹2' },
      { id: 'c', label: '₹5' },
      { id: 'd', label: '₹10' },
    ],
    correctOptionId: 'd',
    examTag: 'final',
  },

  // ================= EVS QUESTIONS =================
  {
    id: 'q-ev-1',
    subjectId: 'evs',
    topicId: 'evs-body',
    difficulty: 1,
    type: 'picture',
    prompt: { en: 'Which sense organ helps us SMELL flowers?', hi: 'हम फूलों की खुशबू किस अंग से सूँघते हैं?' },
    speechPrompt: { en: 'Which body part helps us smell flowers?', hi: 'हम किस अंग से सूँघते हैं?' },
    options: [
      { id: 'a', label: 'Eyes', labelHi: 'आँख', emoji: '👀' },
      { id: 'b', label: 'Nose', labelHi: 'नाक', emoji: '👃' },
      { id: 'c', label: 'Ears', labelHi: 'कान', emoji: '👂' },
      { id: 'd', label: 'Hands', labelHi: 'हाथ', emoji: '🖐️' },
    ],
    correctOptionId: 'b',
    examTag: 'term1',
  },
  {
    id: 'q-ev-2',
    subjectId: 'evs',
    topicId: 'evs-nature',
    difficulty: 1,
    type: 'mcq',
    prompt: { en: 'When do we wear a woollen sweater?', hi: 'हम गर्म स्वेटर किस मौसम में पहनते हैं?' },
    speechPrompt: { en: 'In which season do we wear a sweater?', hi: 'हम स्वेटर किस मौसम में पहनते हैं?' },
    visualEmoji: '🧣',
    options: [
      { id: 'a', label: 'Summer', labelHi: 'गर्मी' },
      { id: 'b', label: 'Winter', labelHi: 'सर्दी' },
      { id: 'c', label: 'Rainy', labelHi: 'बरसात' },
    ],
    correctOptionId: 'b',
    examTag: 'term2',
  },
  {
    id: 'q-ev-3',
    subjectId: 'evs',
    topicId: 'evs-helpers-transport',
    difficulty: 2,
    type: 'match',
    prompt: { en: 'Match the Helpers with what they do:', hi: 'हमारे मददगारों का सही मिलान करें:' },
    speechPrompt: { en: 'Match Doctor, Teacher, and Farmer.', hi: 'डॉक्टर, टीचर और किसान का मिलान करें।' },
    matchPairs: [
      { id: 'h1', left: '👩‍⚕️ Doctor', right: 'Hospital 🏥' },
      { id: 'h2', left: '👩‍🏫 Teacher', right: 'School 🏫' },
      { id: 'h3', left: '👨‍🌾 Farmer', right: 'Farm 🌾' },
    ],
    examTag: 'term2',
  },
  {
    id: 'q-ev-4',
    subjectId: 'evs',
    topicId: 'evs-habits-festivals',
    difficulty: 1,
    type: 'mcq',
    prompt: { en: 'What does the RED traffic light mean?', hi: 'लाल ट्रैफिक लाइट का क्या मतलब होता है?' },
    speechPrompt: { en: 'What does the red traffic light say?', hi: 'लाल ट्रैफिक लाइट क्या कहती है?' },
    visualEmoji: '🚦',
    options: [
      { id: 'a', label: 'Go', labelHi: 'चलो' },
      { id: 'b', label: 'Stop', labelHi: 'रुको' },
      { id: 'c', label: 'Run', labelHi: 'दौड़ो' },
    ],
    correctOptionId: 'b',
    examTag: 'final',
  },
  {
    id: 'q-ev-5',
    subjectId: 'evs',
    topicId: 'evs-habits-festivals',
    difficulty: 1,
    type: 'picture',
    prompt: { en: 'Which is the Festival of Lights?', hi: 'दीपों और रोशनी का त्योहार कौन-सा है?' },
    speechPrompt: { en: 'Which festival is the festival of lights?', hi: 'रोशनी का त्योहार कौन-सा है?' },
    options: [
      { id: 'a', label: 'Diwali', labelHi: 'दीवाली', emoji: '🪔' },
      { id: 'b', label: 'Holi', labelHi: 'होली', emoji: '🎨' },
      { id: 'c', label: 'Christmas', labelHi: 'क्रिसमस', emoji: '🎄' },
    ],
    correctOptionId: 'a',
    examTag: 'final',
  },

  // ================= GK (INDIA & UP) QUESTIONS =================
  {
    id: 'q-gk-1',
    subjectId: 'gk',
    topicId: 'gk-india',
    difficulty: 1,
    type: 'picture',
    prompt: { en: 'Which is the National Bird of India?', hi: 'भारत का राष्ट्रीय पक्षी कौन-सा है?' },
    speechPrompt: { en: 'Which is the national bird of India?', hi: 'भारत का राष्ट्रीय पक्षी कौन-सा है?' },
    options: [
      { id: 'a', label: 'Parrot', labelHi: 'तोता', emoji: '🦜' },
      { id: 'b', label: 'Peacock', labelHi: 'मोर', emoji: '🦚' },
      { id: 'c', label: 'Duck', labelHi: 'बत्तख', emoji: '🦆' },
      { id: 'd', label: 'Owl', labelHi: 'उल्लू', emoji: '🦉' },
    ],
    correctOptionId: 'b',
    examTag: 'term1',
  },
  {
    id: 'q-gk-2',
    subjectId: 'gk',
    topicId: 'gk-up',
    difficulty: 1,
    type: 'mcq',
    prompt: { en: 'What is the capital of Uttar Pradesh?', hi: 'उत्तर प्रदेश की राजधानी क्या है?' },
    speechPrompt: { en: 'What is the capital of Uttar Pradesh?', hi: 'उत्तर प्रदेश की राजधानी क्या है?' },
    visualEmoji: '🏛️',
    options: [
      { id: 'a', label: 'Lucknow', labelHi: 'लखनऊ' },
      { id: 'b', label: 'Mumbai', labelHi: 'मुंबई' },
      { id: 'c', label: 'Jaipur', labelHi: 'जयपुर' },
      { id: 'd', label: 'Patna', labelHi: 'पटना' },
    ],
    correctOptionId: 'a',
    examTag: 'term1',
  },
  {
    id: 'q-gk-3',
    subjectId: 'gk',
    topicId: 'gk-up',
    difficulty: 1,
    type: 'mcq',
    prompt: { en: 'In which city of UP is the Taj Mahal located?', hi: 'ताजमहल उत्तर प्रदेश के किस शहर में है?' },
    speechPrompt: { en: 'Where is the Taj Mahal located?', hi: 'ताजमहल किस शहर में है?' },
    visualEmoji: '🕌',
    options: [
      { id: 'a', label: 'Agra', labelHi: 'आगरा' },
      { id: 'b', label: 'Kanpur', labelHi: 'कानपुर' },
      { id: 'c', label: 'Jhansi', labelHi: 'झाँसी' },
    ],
    correctOptionId: 'a',
    examTag: 'term2',
  },
  {
    id: 'q-gk-4',
    subjectId: 'gk',
    topicId: 'gk-india',
    difficulty: 1,
    type: 'picture',
    prompt: { en: 'Which is our National Flower?', hi: 'हमारा राष्ट्रीय फूल कौन-सा है?' },
    speechPrompt: { en: 'Which is the national flower of India?', hi: 'हमारा राष्ट्रीय फूल कौन-सा है?' },
    options: [
      { id: 'a', label: 'Rose', labelHi: 'गुलाब', emoji: '🌹' },
      { id: 'b', label: 'Lotus', labelHi: 'कमल', emoji: '🪷' },
      { id: 'c', label: 'Sunflower', labelHi: 'सूरजमुखी', emoji: '🌻' },
    ],
    correctOptionId: 'b',
    examTag: 'term2',
  },
  {
    id: 'q-gk-5',
    subjectId: 'gk',
    topicId: 'gk-places-smart',
    difficulty: 2,
    type: 'mcq',
    prompt: { en: 'How many colors are there in a Rainbow?', hi: 'इंद्रधनुष (Rainbow) में कितने रंग होते हैं?' },
    speechPrompt: { en: 'How many colors are in a rainbow?', hi: 'इंद्रधनुष में कितने रंग होते हैं?' },
    visualEmoji: '🌈',
    options: [
      { id: 'a', label: '5' },
      { id: 'b', label: '7' },
      { id: 'c', label: '3' },
      { id: 'd', label: '10' },
    ],
    correctOptionId: 'b',
    examTag: 'final',
  },
];

export function getQuestionsForTopic(topicId: string): QuizQuestion[] {
  const exact = QUESTION_BANK.filter((q) => q.topicId === topicId);
  if (exact.length >= 2) return exact;
  // Fallback to same subject questions if a topic has fewer than 2 dedicated questions
  const subjectPrefix = topicId.split('-')[0] as AcademicSubjectId;
  const sameSubject = QUESTION_BANK.filter((q) => q.subjectId === subjectPrefix && q.topicId !== topicId);
  return [...exact, ...sameSubject].slice(0, 3);
}

export function getQuestionsForSubject(subjectId: AcademicSubjectId): QuizQuestion[] {
  return QUESTION_BANK.filter((q) => q.subjectId === subjectId);
}

export function getSchoolExamQuestions(): QuizQuestion[] {
  // Balanced UP Board UKG School Exam Practice paper (12 questions across all 5 subjects)
  const picks: QuizQuestion[] = [
    ...QUESTION_BANK.filter((q) => q.subjectId === 'hindi').slice(0, 3),
    ...QUESTION_BANK.filter((q) => q.subjectId === 'english').slice(0, 3),
    ...QUESTION_BANK.filter((q) => q.subjectId === 'maths').slice(0, 3),
    ...QUESTION_BANK.filter((q) => q.subjectId === 'evs').slice(0, 2),
    ...QUESTION_BANK.filter((q) => q.subjectId === 'gk').slice(0, 2),
  ];
  return picks;
}

/**
 * Generates an automatic Daily Practice set:
 * 3 Hindi + 3 English + 3 Maths + 2 EVS + 2 GK = 13 questions.
 * Gradually increases difficulty when child's past accuracy is high!
 */
export function generateDailyPracticeQuestions(progress: ProgressState): {
  questions: QuizQuestion[];
  level: 'Starter' | 'Growing' | 'Champion';
} {
  // Calculate average accuracy across recent quizzes
  const recent = progress.quizHistory.slice(0, 5);
  let avgPct = 0.55;
  if (recent.length > 0) {
    const sum = recent.reduce((acc, q) => acc + (q.total > 0 ? q.score / q.total : 0.5), 0);
    avgPct = sum / recent.length;
  }

  const targetMaxDiff: 1 | 2 | 3 = avgPct >= 0.8 ? 3 : avgPct >= 0.6 ? 2 : 1;
  const level = targetMaxDiff === 3 ? 'Champion' : targetMaxDiff === 2 ? 'Growing' : 'Starter';

  const pickBySubject = (subject: AcademicSubjectId, count: number): QuizQuestion[] => {
    const pool = QUESTION_BANK.filter((q) => q.subjectId === subject);
    // Prioritize questions matching current difficulty, then fill remaining
    const preferred = pool.filter((q) => q.difficulty <= targetMaxDiff);
    const ordered = [
      ...preferred.sort((a, b) => b.difficulty - a.difficulty),
      ...pool.filter((q) => q.difficulty > targetMaxDiff),
    ];
    return ordered.slice(0, count);
  };

  return {
    level,
    questions: [
      ...pickBySubject('hindi', 3),
      ...pickBySubject('english', 3),
      ...pickBySubject('maths', 3),
      ...pickBySubject('evs', 2),
      ...pickBySubject('gk', 2),
    ],
  };
}
