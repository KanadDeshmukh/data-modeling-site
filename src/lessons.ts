// The list of lessons and the word list. The home page and the "next lesson" links use these.

export const LESSONS = [
  { id: 1, title: "One big sheet", problem: "A phone number is written three times, and one copy gets missed." },
  { id: 2, title: "Sort things out", problem: "Customers, drinks and orders are all mixed together." },
  { id: 3, title: "Two Priyas", problem: "Two customers have the same name. Who do we call?" },
  { id: 4, title: "Join them up", problem: "There's an order that belongs to nobody." },
  { id: 5, title: "Two drinks, one order", problem: "There's nowhere to write the second drink." },
  { id: 6, title: "The price went up", problem: "Changing the menu changes old receipts too." },
  { id: 7, title: "On your own", problem: "A library needs a design, and Bean is on a break." },
];

export const LATER = [
  { level: 2, title: "Confident", about: "SQL, design rules, speed, and changing a live database safely." },
  { level: 3, title: "Advanced", about: "Models for reports: facts, dimensions and star schemas." },
  { level: 4, title: "Professional", about: "From a vague business request to a finished, explained model." },
];

export const WORDS = [
  { word: "Redundancy", lesson: 1, meaning: "The same fact written in more than one place. The copies can end up disagreeing." },
  { word: "Entity", lesson: 2, meaning: "A kind of thing you keep facts about, like a customer or a drink. Each one usually gets its own table." },
  { word: "Attribute", lesson: 2, meaning: "One fact about an entity, like a customer's phone number. It becomes a column." },
  { word: "Primary key", lesson: 3, meaning: "The column that tells every row apart. It is never repeated, never empty, and shouldn't change." },
  { word: "Foreign key", lesson: 4, meaning: "A column that points to a row in another table, like the customer id in orders." },
  { word: "One-to-many", lesson: 4, meaning: "One customer can have many orders, but each order has one customer. The link goes on the \"many\" side." },
  { word: "Many-to-many", lesson: 5, meaning: "An order can have many drinks, and a drink can be in many orders. This needs a table in the middle." },
  { word: "Junction table", lesson: 5, meaning: "The table in the middle of a many-to-many link. Each row joins one thing from each side." },
  { word: "Normalization", lesson: 6, meaning: "Arranging tables so each fact lives in one place. A price someone paid last week is its own fact, so keep it." },
  { word: "Data model", lesson: 7, meaning: "The full plan: which tables you have, what is in each one, and how they link." },
];
