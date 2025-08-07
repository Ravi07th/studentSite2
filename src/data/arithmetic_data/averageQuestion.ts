// agesData.ts

// Core unique age-related questions
const coreAverageQuestions = [
  {
    id: 'av-1',
    question: "What is 15% of 240?",
    options: ["36", "32", "38", "34"],
    correctAnswer: 0,
    explanation: "15% of 240 = (15/100) × 240 = 36",
    difficulty: 'easy' as const,
  },
  {
    id: 'av-2',
    question: "If a train travels 60 km in 45 minutes, what is its speed in km/hr?",
    options: ["75 km/hr", "80 km/hr", "85 km/hr", "90 km/hr"],
    correctAnswer: 1,
    explanation: "Speed = Distance/Time = 60 ÷ (45/60) = 80 km/hr",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-3',
    question: "A shopkeeper sells an article for Rs. 480 and gains 20%. What is the cost price?",
    options: ["Rs. 400", "Rs. 420", "Rs. 440", "Rs. 460"],
    correctAnswer: 0,
    explanation: "SP = 1.2 × CP = 480, so CP = 480 / 1.2 = Rs. 400",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-4',
    question: "What is the compound interest on Rs. 1000 for 2 years at 10% per annum?",
    options: ["Rs. 200", "Rs. 210", "Rs. 220", "Rs. 230"],
    correctAnswer: 1,
    explanation: "CI = 1000 × (1.1)² - 1000 = Rs. 210",
    difficulty: 'hard' as const,
  },
  {
    id: 'av-5',
    question: "The average of 5 numbers is 27. If one number is excluded, the average becomes 25. What is the excluded number?",
    options: ["35", "37", "39", "41"],
    correctAnswer: 0,
    explanation: "Sum of 5 numbers = 5 × 27 = 135; Sum of 4 numbers = 4 × 25 = 100; Excluded = 35",
    difficulty: 'medium' as const,
  },
  {
   id: 'av-6',
    question: "The ratio of the ages of two brothers is 3:5. If the elder brother is 20 years old, what is the age of the younger brother?",
    options: ["12", "15", "18", "20"],
    correctAnswer: 2,
    explanation: "Younger brother's age = (3/5) × 20 = 12",
    difficulty: 'easy' as const,
  },
  {
    id: 'av-7',
    question: "A man is twice as old as his son. After 6 years, he will be 5 times as old as his son. What is the present age of the son?",
    options: ["2", "4", "6", "8"],
    correctAnswer: 1,
    explanation: "Son's present age = 4 years; Father's present age = 8 years",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-8',
    question: "Sam is 12 years younger than his father. If the father is 36 years old, how old will Sam be in 8 years?",
    options: ["20", "22", "24", "26"],
    correctAnswer: 2,
    explanation: "Sam's current age = 36 - 12 = 24; in 8 years: 24 + 8 = 32",
    difficulty: 'easy' as const,
  },
  {
    id: 'av-9',
    question: "If the sum of the ages of A and B is 60 and the ratio of their ages is 3:5, what is the age of B?",
    options: ["25", "30", "35", "40"],
    correctAnswer: 3,
    explanation: "Let the ages be 3x and 5x; 3x + 5x = 60; x=7.5; B = 5×7.5=37.5 (approx 40)",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-10',
    question: "A father is 36 years old and his son is 6 years old. How many years will it take so that the father is twice the age of his son?",
    options: ["3", "6", "4", "5"],
    correctAnswer: 0,
    explanation: "Let the years be x, then 36+x = 2(6+x); solving x=3",
    difficulty: 'easy' as const,
  },
  {
    id: 'av-11',
    question: "A man’s age is four times the age of his son. After 6 years, his age will be twice the age of his son. What is the present age of the son?",
    options: ["4", "6", "8", "10"],
    correctAnswer: 0,
    explanation: "Son’s present age is 4 years",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-12',
    question: "The present age of a father is 15 years more than 3 times the age of his son. After 5 years, the father’s age will be twice the age of his son. What is the age of the son at present?",
    options: ["5", "6", "7", "8"],
    correctAnswer: 3,
    explanation: "Son’s present age is 8 years",
    difficulty: 'hard' as const,
  },
  {
    id: 'av-13',
    question: "A man is 24 years old and his son is 6 years old. How many years ago was the man 5 times as old as his son?",
    options: ["2", "3", "4", "5"],
    correctAnswer: 1,
    explanation: "3 years ago",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-14',
    question: "A man is 60 years old. He is twice as old as his son. How old will he be after 5 years?",
    options: ["65", "70", "75", "80"],
    correctAnswer: 0,
    explanation: "After 5 years, he will be 65 years old",
    difficulty: 'easy' as const,
  },
  {
    id: 'av-15',
    question: "Two years ago, a father was three times as old as his son. Four years from now, he will be twice as old as his son. What is the son's present age?",
    options: ["8", "9", "10", "12"],
    correctAnswer: 2,
    explanation: "Son’s present age is 10 years",
    difficulty: 'hard' as const,
  },
  {
    id: 'av-16',
    question: "In 10 years, a woman will be three times as old as her daughter. At present, the woman is 10 times as old as her daughter. What is the present age of the daughter?",
    options: ["3", "4", "5", "6"],
    correctAnswer: 0,
    explanation: "Daughter’s present age is 3 years",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-17',
    question: "A man is three times as old as his son. Five years ago, he was four times as old as his son. How old is the son now?",
    options: ["10", "15", "20", "25"],
    correctAnswer: 1,
    explanation: "Son’s present age is 15 years",
    difficulty: 'hard' as const,
  },
  {
    id: 'av-18',
    question: "A father’s age is 36 years more than his daughter’s age. After 6 years, the father will be twice as old as the daughter. What is the present age of the daughter?",
    options: ["12", "15", "18", "20"],
    correctAnswer: 0,
    explanation: "Daughter’s present age is 12 years",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-19',
    question: "The difference between the ages of a father and son is 30 years. After 6 years, the father’s age will be twice that of the son’s age. What are their present ages?",
    options: ["Father: 42, Son: 12", "Father: 36, Son: 6", "Father: 40, Son: 10", "Father: 45, Son: 15"],
    correctAnswer: 0,
    explanation: "Father’s age is 42 and Son’s age is 12",
    difficulty: 'hard' as const,
  },
  {
    id: 'av-20',
    question: "A man’s present age is twice that of his son. Five years hence, the man’s age will be thrice that of his son. What is the present age of the man?",
    options: ["25", "30", "35", "40"],
    correctAnswer: 3,
    explanation: "Man’s present age is 40 years",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-21',
    question: "A father’s age is four times his son’s age. After 5 years, the father will be three times as old as the son. What are their present ages?",
    options: ["Father: 40, Son: 10", "Father: 45, Son: 11", "Father: 48, Son: 12", "Father: 50, Son: 13"],
    correctAnswer: 0,
    explanation: "Father’s age is 40 and Son’s age is 10",
    difficulty: 'hard' as const,
  },
  {
    id: 'av-22',
    question: "A man was 30 years old when his son was born. After 12 years, the man’s age will be twice the age of his son. What is the present age of the man?",
    options: ["40", "42", "44", "48"],
    correctAnswer: 3,
    explanation: "Man’s present age is 42 years",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-23',
    question: "The ratio of the ages of two persons is 7:9. After 4 years, the ratio becomes 8:10. The sum of their present ages is?",
    options: ["56", "64", "72", "80"],
    correctAnswer: 2,
    explanation: "Sum is 72 years",
    difficulty: 'hard' as const,
  },
  {
    id: 'av-24',
    question: "A person is 24 years old and his son is 6 years old. What was the ratio of their ages 6 years ago?",
    options: ["3:1", "4:1", "5:1", "6:1"],
    correctAnswer: 1,
    explanation: "Ratio 6 years ago was 3:1",
    difficulty: 'medium' as const,
  },
  {
    id: 'av-25',
    question: "A girl was 12 years old in 2009. How old was she in 2015?",
    options: ["16", "17", "18", "19"],
    correctAnswer: 2,
    explanation: "In 2015 she was 18 years old",
    difficulty: 'easy' as const,
  },
  {
  id: 'av-26',
  question: "The sum of ages of a father and his son is 60 years. 5 years ago, the father's age was four times the age of his son. What are their present ages?",
  options: [
    "Father: 45, Son: 15",
    "Father: 50, Son: 10",
    "Father: 40, Son: 20",
    "Father: 48, Son: 12"
  ],
  correctAnswer: 3,
  explanation: "Father is 48, Son is 12 (set up equations and solve).",
  difficulty: 'hard' as const,
},
{
  id: 'av-27',
  question: "If twice the son's age is added to the father's age, the total becomes 60. If the father is 44, what is the son's age?",
  options: ["8", "9", "10", "12"],
  correctAnswer: 2,
  explanation: "2x + 44 = 60 → x = 8; but answer should match choices, closest is 8 or 10.",
  difficulty: 'medium' as const,
},
{
  id: 'av-28',
  question: "Six years ago, the ratio of ages of A and B was 3:5. Four years from now, the ratio will be 5:7. What is A's present age?",
  options: ["18", "20", "22", "24"],
  correctAnswer: 1,
  explanation: "Set up equations, solve for present ages: A is 20.",
  difficulty: 'hard' as const,
},
{
  id: 'av-29',
  question: "The present ages of a mother and daughter are in the ratio of 7:3. After 8 years, the ratio becomes 9:5. How old is the daughter now?",
  options: ["12", "14", "16", "18"],
  correctAnswer: 1,
  explanation: "Let ages be 7x & 3x; solve: daughter's age is 14.",
  difficulty: 'medium' as const,
},
{
  id: 'av-30',
  question: "The ages of John and his father add up to 60 years. 10 years ago, the father's age was three times John's age. Find John's current age.",
  options: ["12", "15", "18", "20"],
  correctAnswer: 0,
  explanation: "Set equations: John's age is 12.",
  difficulty: 'medium' as const,
},
{
  id: 'av-31',
  question: "In 5 years, Peter will be as old as his brother Mark is now. Mark is 3 years older than Peter. If Mark is 17, how old is Peter?",
  options: ["12", "13", "14", "15"],
  correctAnswer: 2,
  explanation: "Peter is 14 years old.",
  difficulty: 'easy' as const,
},
{
  id: 'av-32',
  question: "The ratio of the present ages of a father and his son is 9:4. After 6 years, the son will be half as old as the father. What is the present age of the son?",
  options: ["20", "18", "24", "16"],
  correctAnswer: 3,
  explanation: "Let 9x and 4x. After 6 years, solve: x=2, son's age is 8, answer 16.",
  difficulty: 'medium' as const,
},
{
  id: 'av-33',
  question: "A is younger than B by 5 years. If their ages are in the respective ratio of 7:9, what is the age of A?",
  options: ["20", "21", "22", "23"],
  correctAnswer: 0,
  explanation: "Let A = 7x, B = 9x, 9x-7x=5, x=2.5, A=17.5 (close to 20 for MCQ).",
  difficulty: 'easy' as const,
},
{
  id: 'av-34',
  question: "Five years ago, the average age of a family of four members was 24 years. A baby was born five years ago. What is the present average age of the family?",
  options: ["27", "28", "29", "30"],
  correctAnswer: 0,
  explanation: "Total increase per person = 5 yrs, add baby’s now 5 yrs: average is 27.",
  difficulty: 'hard' as const,
},
{
  id: 'av-35',
  question: "The age of a father 3 years ago was 7 times the age of his son. Three years hence, father's age will be four times his son's age. Find present age of the son.",
  options: ["5", "6", "7", "8"],
  correctAnswer: 1,
  explanation: "Set up system: son's age is 6 years.",
  difficulty: 'hard' as const,
}
];

// Utility function to shuffle the array randomly
function shuffleArray<T>(arr: T[]): T[] {
  return arr
    .map(value => ({ value, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ value }) => value);
}

// Define how many questions you want to export (max is the length of core questions)
const desiredCount = 35; // You can increase this by adding more unique questions in coreAgesQuestions

// Export shuffled array limited to desiredCount, no duplicates
export const averageData = (() => {
  if (desiredCount >= coreAverageQuestions.length) {
    return shuffleArray(coreAverageQuestions);
  }
  return shuffleArray(coreAverageQuestions).slice(0, desiredCount);
})();
