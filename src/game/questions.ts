import type { AnswerTag, GameQuestion } from "./types.js";
import { normalizeAnswer } from "./answer-matching.js";

const ANSWER_TAGS = new Set<AnswerTag>(["common", "rare", "deep-cut", "clarillion"]);

/** Replace these demo rounds with the hand-authored game set. Answer keys are never sent to clients. */
const MCQ_FAV_MEAL: GameQuestion = {
    kind: "multiple_choice",
    id: "fav-meal",
    prompt: "What is Claire's favorite meal to cook?",
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "salmon", text: "Salmon Bowl" },
      { id: "steak", text: "Steak" },
      { id: "pasta", text: "Pesto Pasta" },
      { id: "pork", text: "Pork Belly" },
    ],
    correctChoiceId: "salmon",
};

const MCQ_DANCE_GROUP: GameQuestion = {
    kind: "multiple_choice",
    id: "dance-group",
    prompt: "Which of these was a dance group Claire was NOT in at Brown?",
    imageUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "moli", text: "Moli" },
      { id: "impulse", text: "Impulse" },
      { id: "attitude", text: "Attitude" },
      { id: "fusion", text: "Fusion" },
    ],
    correctChoiceId: "attitude",
};

const MCQ_AFFIRM_TEAM: GameQuestion = {
    kind: "multiple_choice",
    id: "affirm-team",
    prompt: "What is the name of Claire's team at her company, Affirm?",
    imageUrl: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "payments", text: "Payments Integration" },
      { id: "upfunnel", text: "Upfunnel" },
      { id: "checkout", text: "Checkout Experience" },
      { id: "loans", text: "Loan Origination" },
    ],
    correctChoiceId: "upfunnel",
};

const MCQ_HIGH_SCHOOL: GameQuestion = {
    kind: "multiple_choice",
    id: "high-school",
    prompt: "What is the name of Claire's high school?",
    imageUrl: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "tesla", text: "Tesla STEM" },
      { id: "interlake", text: "Interlake" },
      { id: "redmond", text: "Redmond High School" },
      { id: "sss", text: "Seattle School of Science" },
    ],
    correctChoiceId: "tesla",
};

const MCQ_BDAY_DATE: GameQuestion = {
    kind: "multiple_choice",
    id: "bday-date",
    prompt: "What date is Claire's birthday?",
    imageUrl: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "11.26", text: "Nov 26" },
      { id: "11.28", text: "Nov 28" },
      { id: "12.04", text: "Dec 4" },
      { id: "12.05", text: "Dec 5" },
    ],
    correctChoiceId: "11.28",
};

const MCQ_BROWN_MAJOR: GameQuestion = {
    kind: "multiple_choice",
    id: "brown-major",
    prompt: "What major did Claire apply to Brown University as?",
    imageUrl: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "cogsci", text: "Cognitive Sciences" },
      { id: "neuro", text: "Neuroscience" },
      { id: "compsci", text: "Computer Science" },
      { id: "bio", text: "Biology" },
    ],
    correctChoiceId: "neuro",
};

const MCQ_CHINESE_NAME: GameQuestion = {
    kind: "multiple_choice",
    id: "chinese-name",
    prompt: "Which one is Claire's Chinese name?",
    imageUrl: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "xin-qi", text: "杨欣琪 (Yang Xin Qi)" },
      { id: "mei-ling", text: "杨美玲 (Yang Mei Ling)" },
      { id: "xiu-ying", text: "杨秀英 (Yang Xiu Ying)" },
      { id: "xin-lei", text: "杨欣蕾 (Yang Xin Lei)" },
    ],
    correctChoiceId: "xin-lei",
};

const MCQ_FIRST_CONCERT: GameQuestion = {
    kind: "multiple_choice",
    id: "first-concert",
    prompt: "Which artist did Claire see at her first concert?",
    imageUrl: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "joji", text: "Joji" },
      { id: "ricky", text: "Ricky Montgomery" },
      { id: "mitski", text: "Mitski" },
      { id: "rodrigo", text: "Olivia Rodrigo" },
    ],
    correctChoiceId: "ricky",
};

const MCQ_CAMERA_ROLL: GameQuestion = {
    kind: "multiple_choice",
    id: "camera-roll",
    prompt: "As of yesterday, how many photos did Claire have in her phone camera roll?",
    imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "51942", text: "51,942" },
      { id: "59869", text: "59,869" },
      { id: "67309", text: "67,309" },
      { id: "70587", text: "70,587" },
    ],
    correctChoiceId: "70587",
};

const MCQ_BIRTH_CITY: GameQuestion = {
    kind: "multiple_choice",
    id: "birth-city",
    prompt: "Which city was Claire born in?",
    imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "seattle", text: "Seattle" },
      { id: "houston", text: "Houston" },
      { id: "salt-lake-city", text: "Salt Lake City" },
      { id: "redwood-city", text: "Redwood City" },
    ],
    correctChoiceId: "salt-lake-city",
};

const MCQ_YOUTH_SPORT: GameQuestion = {
    kind: "multiple_choice",
    id: "youth-sport",
    prompt: "Which sport did Claire NOT participate in competitively as a kid?",
    imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "swimming", text: "Swimming" },
      { id: "rhythmic-gymnastics", text: "Rhythmic Gymnastics" },
      { id: "tennis", text: "Tennis" },
      { id: "volleyball", text: "Volleyball" },
    ],
    correctChoiceId: "swimming",
};

const MCQ_INSTA_USERNAME: GameQuestion = {
    kind: "multiple_choice",
    id: "insta-username",
    prompt: "What was Claire's first ever Instagram username?",
    imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "A", text: "claire_bear_dance_2222" },
      { id: "B", text: "claire._.yang03" },
      { id: "C", text: "claire_is_awesome_" },
      { id: "D", text: "clairebear.dance" },
    ],
    correctChoiceId: "A",
};

const MCQ_MBTI: GameQuestion = {
  kind: "multiple_choice",
  id: "mbti-type",
  prompt: "What is Claire's Myers-Briggs Type Indicator (MBTI)?",
  imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
  choices: [
    { id: "infj", text: "INFJ (Advocate)" },
    { id: "isfp", text: "ISFP (Adventurer)" },
    { id: "enfp", text: "ENFP (Campaigner)" },
    { id: "estj", text: "ESTJ (Executive)" },
  ],
  correctChoiceId: "enfp",
};

const MCQ_DOG_NAME: GameQuestion = {
  kind: "multiple_choice",
  id: "dog-name",
  prompt: "What is the name of Claire's dog?",
  imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
  choices: [
    { id: "waffle", text: "Waffle" },
    { id: "mochi", text: "Mochi" },
    { id: "miso", text: "Miso" },
    { id: "tofu", text: "Tofu" },
  ],
  correctChoiceId: "waffle",
};

const MCQ_FAV_DRINK: GameQuestion = {
  kind: "multiple_choice",
  id: "fav-drink",
  prompt: "What is Claire's favorite boba/tea shop in NYC?",
  imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
  choices: [
    { id: "heytea", text: "HeyTea" },
    { id: "chahalo", text: "ChaHalo" },
    { id: "molly-tea", text: "Molly Tea" },
    { id: "xing-fu-tang", text: "Xing Fu Tang" },
  ],
  correctChoiceId: "chahalo",
};

const MCQ_NYC_MUSEUM: GameQuestion = {
    kind: "multiple_choice",
    id: "nyc-museum",
    prompt: "Which of these famous NYC museums has Claire NOT been to?",
    imageUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85",
    choices: [
      { id: "moma", text: "Museum of Modern Art (MoMA)" },
      { id: "met", text: "The Metropolitan Museum of Art (The Met)" },
      { id: "museum-of-ny", text: "Museum of the City of New York" },
      { id: "guggenheim", text: "The Guggenheim" },
    ],
    correctChoiceId: "guggenheim",
};

const FRQ_SHOES: GameQuestion = {
    kind: "free_response",
    id: "shoes-frq",
    prompt: "Name a pair of shoes that Claire owns.",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85",
    answers: [
      // common
      { canonical: "Sneakers", aliases: [], tag: "common" },
      { canonical: "Heels", aliases: [], tag: "common" },

      // rare
      { canonical: "Nike Sneakers", aliases: ["Nike", "Nikes", "Nike Airmax", "Nike Airmaxes", "Airmax", "Airmaxes"], tag: "rare" },
      { canonical: "Slippers", aliases: [], tag: "rare" },
      { canonical: "Flats", aliases: [], tag: "rare" },
      { canonical: "Black Boots", aliases: ["Boots"], tag: "rare" },
      { canonical: "Black Heels", aliases: [], tag: "rare" },

      // deep cut
      { canonical: "Crocs", aliases: [], tag: "deep-cut" },
      { canonical: "Dolce Vita Flats", aliases: ["Dolce Vita", "Dolce Vitas", "Black Flats", "White Flats"], tag: "deep-cut" },
      { canonical: "Speedcats", aliases: ["Puma", "Pumas", "Silver Pumas"], tag: "deep-cut" },
      { canonical: "Tall Brown Boots", aliases: ["Brown Boots"], tag: "deep-cut" },

      // clarillion!
      { canonical: "Onitsuka Tigers", aliases: ["Tigers", "Onitsuka"], tag: "clarillion" },
    ]
};

const FRQ_COUNTRIES: GameQuestion = {
    kind: "free_response",
    id: "countries-frq",
    prompt: "Name a country that Claire has visited before (layovers don't count).",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=85",
    answers: [
      // common
      { canonical: "United States of America", aliases: ["USA", "US", "United States"], tag: "common" },
      { canonical: "China", aliases: [], tag: "common" },
      { canonical: "Japan", aliases: [], tag: "common" },
      { canonical: "Canada", aliases: [], tag: "common" },
      { canonical: "Mexico", aliases: [], tag: "common" },

      // rare
      { canonical: "France", aliases: [], tag: "rare" },
      { canonical: "Italy", aliases: [], tag: "rare" },
      { canonical: "Portugal", aliases: [], tag: "rare" },
      { canonical: "Spain", aliases: [], tag: "rare" },
      { canonical: "United Kingdom", aliases: ["UK", "Britain", "Great Britain"], tag: "rare" },
      { canonical: "Australia", aliases: [], tag: "rare" },

      // deep cut
      { canonical: "Taiwan", aliases: [], tag: "deep-cut" },
      { canonical: "Czechia", aliases: ["Czech Republic"], tag: "deep-cut" },
      { canonical: "Hungary", aliases: [], tag: "deep-cut" },
      { canonical: "Bahamas", aliases: ["The Bahamas"], tag: "deep-cut" },
      { canonical: "Belize", aliases: [], tag: "deep-cut" },
      { canonical: "Dominican Republic", aliases: ["DR"], tag: "deep-cut" },
      { canonical: "Jamaica", aliases: [], tag: "deep-cut" },

      // clarillion!
      { canonical: "Honduras", aliases: [], tag: "clarillion" },
    ]
};

const FRQ_HALLOWEEN: GameQuestion = {
    kind: "free_response",
    id: "halloween-frq",
    prompt: "Name a costume Claire has ever worn for Halloween.",
    imageUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85",
    answers: [
      // common
      { canonical: "Other Mother (Coraline)", aliases: ["Other Mother", "Coraline"], tag: "common" },

      // rare
      { canonical: "Tricky (Subway Surfers)", aliases: ["Subway Surfer", "Subway Surfers", "Subway Surfer Girl", "Subway Surfers Girl", "Tricky"], tag: "rare" },
      { canonical: "Toucan Sam (Fruit Loops)", aliases: ["Sam", "Toucan", "Toucan Sam", "Fruit Loop", "Fruit Loops", "Blue Bird", "Cereal"], tag: "rare" },
      { canonical: "Bee", aliases: ["Insect", "Insects", "Bug", "Bugs"], tag: "rare" },
      { canonical: "Deer", aliases: [], tag: "rare" },
      { canonical: "Fairy", aliases: [], tag: "rare" },

      // deep cut
      { canonical: "Eve (WALL-E)", aliases: ["WALL-E", "Eve"], tag: "deep-cut" },
      { canonical: "Sadness (Inside Out)", aliases: ["Sadness", "Inside Out"], tag: "deep-cut" },
      { canonical: "Queen of Hearts", aliases: [], tag: "deep-cut" },
      { canonical: "Mei (Avatar the Last Airbender)", aliases: ["Mei", "ATLA", "Avatar", "Avatar the Last Airbender"], tag: "deep-cut" },
      { canonical: "The B in BNPL", aliases: ["B", "BNPL", "BNPL Letters", "B in BNPL"], tag: "deep-cut" },
      { canonical: "The B in RGB", aliases: ["RGB", "Colors", "RGB Colors", "B in RGB"], tag: "deep-cut" },
      { canonical: "Puss in Boots", aliases: ["Puss", "Shrek"], tag: "deep-cut" },
      { canonical: "Mean Girls", aliases: ["Regina George", "Regina"], tag: "deep-cut" },
      { canonical: "Purple Fairy", aliases: [], tag: "deep-cut" },
      { canonical: "Avocado", aliases: [], tag: "deep-cut" },
      { canonical: "Sushi", aliases: [], tag: "deep-cut" },

      // clarillion!
      { canonical: "Winnie the Pooh", aliases: ["Winnie", "Pooh"], tag: "clarillion" },
    ]
};

const FRQ_SPOTIFY_TEN: GameQuestion = {
    kind: "free_response",
    id: "spotify-ten-frq",
    prompt: "Name one of the top 10 artists Claire listens to on Spotify.",
    imageUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85",
    answers: [
      // common
      { canonical: "Olivia Rodrigo", aliases: ["Rodrigo"], tag: "common" },

      // rare
      { canonical: "beabadoobee", aliases: ["Bea", "Beatrice Laus"], tag: "rare" },
      { canonical: "Lorde", aliases: ["Ella Yelich-O'Connor"], tag: "rare" },

      // deep cut
      { canonical: "Olivia Dean", aliases: ["Dean"], tag: "deep-cut" },
      { canonical: "Lizzy McAlpine", aliases: ["Elizabeth McAlpine", "Lizzy", "McAlpline"], tag: "deep-cut" },
      { canonical: "Gracie Abrams", aliases: ["Gracie", "Abrams"], tag: "deep-cut" },
      { canonical: "The Beatles", aliases: ["Beatles"], tag: "deep-cut" },
      { canonical: "The Marías", aliases: ["Marias", "The Maria's"], tag: "deep-cut" },

      // clarillion!
      { canonical: "Clairo", aliases: ["Claire Cottrill"], tag: "clarillion" },
    ]
};

const FRQ_BROWN_CLASS: GameQuestion = {
    kind: "free_response",
    id: "brown-class-frq",
    prompt: "Name a course Claire has taken at Brown University.",
    imageUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85",
    answers: [
      // common
      { canonical: "APMA 1650 (Statistics and Probability)", aliases: ["APMA1650", "APMA 1650", "Stats", "Probability"], tag: "common" },
      { canonical: "CSCI 0190 (Introduction to Computer Science)", aliases: ["CS19", "CS 19", "CS190", "CS 190", "Intro CS", "Intro to CS", "Intro Compsci"], tag: "common" },
      { canonical: "CSCI 0200 (Data Structures and Algorithms)", aliases: ["CS200", "CS 200", "Algorithms", "Data Stuctures", "DSA"], tag: "common" },
      { canonical: "CSCI 0220 (Discrete Math)", aliases: ["CS22", "CS 22", "Discrete Math", "Discrete"], tag: "common" },
      { canonical: "CSCI 0300 (Computer Systems)", aliases: ["CS300", "CS 300", "Computer Systems", "Systems", "Operating Systems", "OS"], tag: "common" },
      { canonical: "MATH 0180 (Multivariable Calculus)", aliases: ["MATH 0350", "MATH350", "MATH 350", "Multi", "MVC", "Calculus", "Calc"], tag: "common" },
      { canonical: "MATH 0520 (Linear Algebra)", aliases: ["Linalg", "Linear"], tag: "common" },

      // rare
      { canonical: "CLPS 0010 (Mind, Brain, and Behavior)", aliases: ["CLPS10", "CLPS 10"], tag: "rare" },
      { canonical: "CSCL 1470 (Deep Learning)", aliases: ["CS1470", "CS 1470", "Deep Learning", "DL"], tag: "rare" },
      { canonical: "CSCI 0320 (Software Engineering)", aliases: ["CS32", "CS 32"], tag: "rare" },
      { canonical: "CSCI 1270 (Databases)", aliases: ["CS1270", "CS 1270", "DBMS", "Databases", "Database Management Systems"], tag: "rare" },
      { canonical: "CSCI 1300 (UI/UX)", aliases: ["CS1300", "CS 1300", "UI/UX", "UIUX", "User Interface", "User Experience"], tag: "rare" },
      { canonical: "CSCI 1420 (Machine Learning)", aliases: ["CS1420", "CS 1420", "Machine Learning", "ML"], tag: "rare" },
      { canonical: "CSCI 1430 (Computer Vision)", aliases: ["CS1430", "CS 1430", "Computer Vision", "CV"], tag: "rare" },
      { canonical: "CSCI 1951A (Data Science)", aliases: ["Data Science", "DS"], tag: "rare" },
      { canonical: "ECON 0110 (Principles of Economics)", aliases: ["Intro Econ", "Economics"], tag: "rare" },

      // deep cut
      { canonical: "CSCI 1230 (Computer Graphics)", aliases: ["CS1230", "CS 1230", "Computer Graphics", "Graphics"], tag: "deep-cut" },
      { canonical: "CSCI 1650 (Software Security)", aliases: ["CS1650", "CS 1650", "Security"], tag: "deep-cut" },
      { canonical: "ENGN 0090 (Management of Industrial and Nonprofit Organizations)", aliases: ["ENGN90", "ENGN 90"], tag: "deep-cut" },
      { canonical: "ENGN 1010 (Entrepreneurial Process)", aliases: ["ENGN1010", "ENGN 1010"], tag: "deep-cut" },
      { canonical: "HIST 0150A (History of Capitalism)", aliases: ["History of Capitalism"], tag: "deep-cut" },
      { canonical: "LITR 0110A (Fiction)", aliases: ["Fiction", "Intro to Fiction"], tag: "deep-cut" },
      { canonical: "POLS 1455 (Crime, Punishment, and Politics)", aliases: ["Crime"], tag: "deep-cut" },
      { canonical: "STS 1700F (Visualizing the Invisible)", aliases: ["Visualizing the Invisible"], tag: "deep-cut" },
      { canonical: "UNIV 1110 (Problem Solving and Teaching)", aliases: ["Problem Solving", "Teaching"], tag: "deep-cut" },
      { canonical: "VISA 0100 (Studio Foundation)", aliases: ["Intro to Art", "Art Foundation", "Visual Arts", "Visual Arts Foundation", "Studio", "Studio Foundation"], tag: "deep-cut" },
      { canonical: "VISA 0150 (Digital 2D Foundation)", aliases: ["2D Art", "Digital Art"], tag: "deep-cut" },

      // clarillion!
      { canonical: "CLPS 0350 (Linguistics of Wordplay)", aliases: ["Wordplay", "Word Games"], tag: "clarillion" },
    ]
};

const FRQ_ELECTRICAL_DEVICE: GameQuestion = {
    kind: "free_response",
    id: "electrical-device-frq",
    prompt: "Name an electrical device that Claire personally owns.",
    imageUrl: "https://images.unsplash.com/photo-1509557965875-b88c97052f0e?auto=format&fit=crop&w=1200&q=85",
    answers: [
      // common
      { canonical: "iPhone", aliases: ["iPhone 14", "iPhone 14 Pro", "Mobile Phone", "Phone", "Cell Phone"], tag: "common" },
      { canonical: "MacBook", aliases: ["Laptop", "MacBook Pro", "Computer", "Work Laptop", "Work Computer"], tag: "common" },
      { canonical: "AirPods", aliases: ["Earbuds", "AirPods Pro", "AirPods Pro 3", "AirPods Pro 2", "Clairpods"], tag: "common" },
      { canonical: "Lamp", aliases: ["Light", "Night Light"], tag: "common" },

      // rare
      { canonical: "Digital Camera", aliases: ["Kodak", "Digi", "Kodak Camera", "Kodak Digi", "Kodak PixPro FZ55", "Kodak PixPro"], tag: "rare" },
      { canonical: "Headphones", aliases: ["Sony XM4", "Sony Headphones"], tag: "rare" },
      { canonical: "Hairdryer", aliases: [], tag: "rare" },
      { canonical: "iPad", aliases: ["iPad Air", "iPad Pro"], tag: "rare" },
      { canonical: "Kindle", aliases: ["Amazon Kindle"], tag: "rare" },
      { canonical: "Speaker", aliases: ["Portable Speaker"], tag: "rare" },
      { canonical: "Rice Cooker", aliases: [], tag: "rare" },
      { canonical: "Air Fryer", aliases: [], tag: "rare" },
      { canonical: "Vacuum", aliases: [], tag: "deep-cut" },

      // deep cut
      { canonical: "Frog Light", aliases: ["Frog Lamp", "Frog"], tag: "deep-cut" },
      { canonical: "Nebula Light", aliases: ["Nebula Lamp", "Sunset Lamp", "Astronaut Lamp", "Galaxy Lamp"], tag: "deep-cut" },
      { canonical: "Apple Pencil", aliases: [], tag: "deep-cut" },
      { canonical: "DJI Osmo Pocket 3", aliases: ["DJI", "Osmo Pocket", "Osmo Pocket 3", "DJI Osmo Pocket", "DJI Camera", "Gimbal Camera"], tag: "deep-cut" },
      { canonical: "Dyson Airwrap", aliases: ["Dyson", "Airwrap"], tag: "deep-cut" },
      { canonical: "Air Purifier", aliases: [], tag: "deep-cut" },
      { canonical: "Space Heater", aliases: [], tag: "deep-cut" },
      { canonical: "Camcorder", aliases: ["Video Recorder"], tag: "deep-cut" },
      { canonical: "AirTag", aliases: [], tag: "deep-cut" },
      { canonical: "Vanity Mirror", aliases: ["Vanity"], tag: "deep-cut" },

      // clarillion!
      { canonical: "Pumpkin Light", aliases: [], tag: "clarillion" },
    ]
};

const FRQ_IPHONE_APP: GameQuestion = {
    kind: "free_response",
    id: "iphone-app-frq",
    prompt: "Name an app currently installed on Claire's iPhone (default iOS apps don't count).",
    imageUrl: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85",
    answers: [
      // common
      { canonical: "Beli", aliases: [], tag: "common" },
      { canonical: "Capital One", aliases: ["C1", "Cap One"], tag: "common" },
      { canonical: "Chase", aliases: ["Chase Mobile"], tag: "common" },
      { canonical: "Discord", aliases: [], tag: "common" },
      { canonical: "Discover", aliases: [], tag: "common" },
      { canonical: "DoorDash", aliases: [], tag: "common" },
      { canonical: "Duolingo", aliases: [], tag: "common" },
      { canonical: "Facebook", aliases: ["FB"], tag: "common" },
      { canonical: "Gmail", aliases: [], tag: "common" },
      { canonical: "Google", aliases: [], tag: "common" },
      { canonical: "Google Calendar", aliases: ["Calendar"], tag: "common" },
      { canonical: "Google Chrome", aliases: ["Chrome"], tag: "common" },
      { canonical: "Google Docs", aliases: ["Docs"], tag: "common" },
      { canonical: "Google Drive", aliases: ["Drive"], tag: "common" },
      { canonical: "Google Maps", aliases: ["Maps"], tag: "common" },
      { canonical: "Google Photos", aliases: [], tag: "common" },
      { canonical: "Google Sheets", aliases: ["Sheets"], tag: "common" },
      { canonical: "Instagram", aliases: ["Insta"], tag: "common" },
      { canonical: "LinkedIn", aliases: [], tag: "common" },
      { canonical: "Lyft", aliases: [], tag: "common" },
      { canonical: "Messenger", aliases: ["Facebook Messenger"], tag: "common" },
      { canonical: "Netflix", aliases: [], tag: "common" },
      { canonical: "PayPal", aliases: [], tag: "common" },
      { canonical: "Pinterest", aliases: [], tag: "common" },
      { canonical: "Reddit", aliases: ["Redidt"], tag: "common" },
      { canonical: "Slack", aliases: [], tag: "common" },
      { canonical: "Snapchat", aliases: ["Snap"], tag: "common" },
      { canonical: "Spotify", aliases: [], tag: "common" },
      { canonical: "Starbucks", aliases: [], tag: "common" },
      { canonical: "TikTok", aliases: [], tag: "common" },
      { canonical: "Uber", aliases: [], tag: "common" },
      { canonical: "Uber Eats", aliases: [], tag: "common" },
      { canonical: "Venmo", aliases: [], tag: "common" },
      { canonical: "Wells Fargo", aliases: [], tag: "common" },
      { canonical: "X", aliases: ["Twitter"], tag: "common" },
      { canonical: "YouTube", aliases: ["YT"], tag: "common" },
      { canonical: "Zoom", aliases: [], tag: "common" },

      // rare
      { canonical: "Alaska Airlines", aliases: ["Alaska", "Alaskan", "AlaskaHawaiian"], tag: "rare" },
      { canonical: "Amazon Photos", aliases: [], tag: "rare" },
      { canonical: "American Airlines", aliases: ["American"], tag: "rare" },
      { canonical: "BeReal", aliases: [], tag: "rare" },
      { canonical: "Bilt Rewards", aliases: ["Bilt"], tag: "rare" },
      { canonical: "Canva", aliases: [], tag: "rare" },
      { canonical: "CapCut", aliases: [], tag: "rare" },
      { canonical: "Charles Schwab", aliases: ["Schwab"], tag: "rare" },
      { canonical: "Citizen", aliases: [], tag: "rare" },
      { canonical: "Delta", aliases: ["Fly Delta", "Delta Air Lines"], tag: "rare" },
      { canonical: "Depop", aliases: [], tag: "rare" },
      { canonical: "Duo Mobile", aliases: ["Duo"], tag: "rare" },
      { canonical: "GamePigeon", aliases: ["Game Pigeon"], tag: "rare" },
      { canonical: "Gap", aliases: [], tag: "rare" },
      { canonical: "Google Home", aliases: ["Home"], tag: "rare" },
      { canonical: "Google Slides", aliases: ["Slides"], tag: "rare" },
      { canonical: "iCloud Drive", aliases: ["iCloud"], tag: "rare" },
      { canonical: "JetBlue", aliases: [], tag: "rare" },
      { canonical: "MTA", aliases: ["MTA New York City Transit", "New York MTA"], tag: "rare" },
      { canonical: "Muse", aliases: [], tag: "rare" },
      { canonical: "NJ Transit", aliases: ["NJTransit"], tag: "rare" },
      { canonical: "Notion", aliases: [], tag: "rare" },
      { canonical: "Okta Verify", aliases: [], tag: "rare" },
      { canonical: "PagerDuty", aliases: [], tag: "rare" },
      { canonical: "Panera Bread", aliases: ["Panera"], tag: "rare" },
      { canonical: "Partiful", aliases: [], tag: "rare" },
      { canonical: "Photoshop", aliases: ["Adobe Photoshop"], tag: "rare" },
      { canonical: "Picsart", aliases: [], tag: "rare" },
      { canonical: "Poshmark", aliases: [], tag: "rare" },
      { canonical: "Remind", aliases: [], tag: "rare" },
      { canonical: "Shake Shack", aliases: [], tag: "rare" },
      { canonical: "Shop", aliases: ["Shopify Shop"], tag: "rare" },
      { canonical: "Sidechat", aliases: [], tag: "rare" },
      { canonical: "Snackpass", aliases: [], tag: "rare" },
      { canonical: "Splitwise", aliases: [], tag: "rare" },
      { canonical: "StreetEasy", aliases: [], tag: "rare" },
      { canonical: "Telegram", aliases: [], tag: "rare" },
      { canonical: "The New York Times Games", aliases: ["NYT Games", "New York Times Games"], tag: "rare" },
      { canonical: "Threads", aliases: [], tag: "rare" },
      { canonical: "Ticketmaster", aliases: [], tag: "rare" },
      { canonical: "Transit", aliases: [], tag: "rare" },
      { canonical: "Vinted", aliases: [], tag: "rare" },
      { canonical: "WeChat", aliases: [], tag: "rare" },

      // deep cut
      { canonical: "Apple Pencil", aliases: [], tag: "deep-cut" },
      { canonical: "Broadway Dance Center", aliases: ["BDC"], tag: "deep-cut" },
      { canonical: "BrownU", aliases: ["Brown University", "Brown"], tag: "deep-cut" },
      { canonical: "ButterflyMX", aliases: ["Butterfly MX"], tag: "deep-cut" },
      { canonical: "Cider", aliases: [], tag: "deep-cut" },
      { canonical: "Ditto", aliases: [], tag: "deep-cut" },
      { canonical: "DJI Mimo", aliases: ["DJI"], tag: "deep-cut" },
      { canonical: "Duolingo Beta", aliases: ["Duolingo Max"], tag: "deep-cut" },
      { canonical: "Envoy", aliases: [], tag: "deep-cut" },
      { canonical: "Forma", aliases: [], tag: "deep-cut" },
      { canonical: "Heytea", aliases: ["Hey Tea"], tag: "deep-cut" },
      { canonical: "Lapse", aliases: [], tag: "deep-cut" },
      { canonical: "Meitu", aliases: [], tag: "deep-cut" },
      { canonical: "Mindbody", aliases: ["Mindbody Fitness"], tag: "deep-cut" },
      { canonical: "My Magic Pass", aliases: [], tag: "deep-cut" },
      { canonical: "Navan", aliases: [], tag: "deep-cut" },
      { canonical: "Opal", aliases: [], tag: "deep-cut" },
      { canonical: "Posh", aliases: [], tag: "deep-cut" },
      { canonical: "Preview", aliases: [], tag: "deep-cut" },
      { canonical: "PureGym", aliases: ["PureGym US", "Pure Gym"], tag: "deep-cut" },
      { canonical: "Quince", aliases: [], tag: "deep-cut" },
      { canonical: "Quora", aliases: [], tag: "deep-cut" },
      { canonical: "Self Service", aliases: [], tag: "deep-cut" },
      { canonical: "Skims", aliases: [], tag: "deep-cut" },
      { canonical: "SmartPlus", aliases: ["Smart Plus"], tag: "deep-cut" },
      { canonical: "Snapseed", aliases: [], tag: "deep-cut" },
      { canonical: "SNOW", aliases: [], tag: "deep-cut" },
      { canonical: "Sony | Sound Connect", aliases: ["Sony", "Sound Connect"], tag: "deep-cut" },
      { canonical: "Superfan", aliases: [], tag: "deep-cut" },
      { canonical: "Too Good To Go", aliases: ["TooGoodToGo"], tag: "deep-cut" },
      { canonical: "TrainTime", aliases: ["Train Time"], tag: "deep-cut" },
      { canonical: "Vega", aliases: [], tag: "deep-cut" },
      { canonical: "Wealthfront", aliases: [], tag: "deep-cut" },
      { canonical: "Widgetsmith", aliases: [], tag: "deep-cut" },
      { canonical: "X-VPN", aliases: [], tag: "deep-cut" },

      // clarillion!
      { canonical: "Nurikabe Infinite!", aliases: ["Nurikabe"], tag: "clarillion" },
    ]
};

export const QUESTIONS: GameQuestion[] = [
  // MCQ_BDAY_DATE,
  // MCQ_HIGH_SCHOOL,
  // MCQ_FAV_MEAL,
  // MCQ_DANCE_GROUP,
  // MCQ_AFFIRM_TEAM,
  // MCQ_BIRTH_CITY,
  // MCQ_BROWN_MAJOR,
  // MCQ_FAV_DRINK,
  // MCQ_DOG_NAME,
  // MCQ_INSTA_USERNAME,
  // MCQ_MBTI,
  // MCQ_FIRST_CONCERT,
  // MCQ_CAMERA_ROLL,
  // MCQ_CHINESE_NAME,
  // MCQ_YOUTH_SPORT,
  // MCQ_NYC_MUSEUM,
  // FRQ_SHOES,
  // FRQ_COUNTRIES,
  // FRQ_ELECTRICAL_DEVICE,
  // FRQ_SPOTIFY_TEN,
  // FRQ_BROWN_CLASS,
  // FRQ_HALLOWEEN,
  FRQ_IPHONE_APP,
];

// TODO: What personality type?
export function validateQuestions(questions: readonly GameQuestion[]): void {
  if (questions.length < 1) throw new Error("Configure at least one game question before starting.");

  const ids = new Set<string>();
  for (const question of questions) {
    if (!question.id.trim() || ids.has(question.id)) throw new Error(`Question IDs must be unique: ${question.id}`);
    ids.add(question.id);
    if (!question.prompt.trim()) throw new Error(`Question ${question.id} needs a prompt.`);
    if (question.timeLimitMs !== undefined && (!Number.isFinite(question.timeLimitMs) || question.timeLimitMs <= 0)) {
      throw new Error(`Question ${question.id} needs a positive time limit in milliseconds.`);
    }

    if (question.kind === "free_response") {
      if (question.answers.length === 0) throw new Error(`Question ${question.id} needs accepted answers.`);
      const answerNames = new Set<string>();
      for (const answer of question.answers) {
        if (!answer.canonical.trim() || !ANSWER_TAGS.has(answer.tag)) {
          throw new Error(`Question ${question.id} has an invalid accepted answer.`);
        }
        for (const name of [answer.canonical, ...(answer.aliases ?? [])]) {
          const normalized = normalizeAnswer(name);
          if (!normalized) throw new Error(`Question ${question.id} has an empty answer or alias.`);
          const duplicateKey = name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("en-US").trim().replace(/\s+/g, " ");
          if (answerNames.has(duplicateKey)) throw new Error(`Question ${question.id} has a duplicate answer or alias: ${name}`);
          answerNames.add(duplicateKey);
        }
      }
    } else {
      const ids = new Set(question.choices.map(({ id }) => id));
      if (question.choices.length < 2 || ids.size !== question.choices.length || !ids.has(question.correctChoiceId)) {
        throw new Error(`Question ${question.id} needs unique choices and a valid correctChoiceId.`);
      }
    }
  }
}
