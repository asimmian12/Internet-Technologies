
import { useEffect, useState } from "react";
import { PageHeader } from "../components/Ui.jsx";
import { getMarketInfo } from "../.config/api.js";

// Creates the list of frequently asked questions.
// Some answers use information from the market settings.
function buildQuestions(market) {
  // Use the market dates if available, otherwise show a default message.
  const dates = market?.dateRange || "Market dates to be confirmed";

  // Build the opening hours using the information from the market settings.
  const hours = market
    ? `Every day, ${market.opensAt} – ${market.closesAt}, with Fridays and Saturdays until ${market.weekendClosesAt}.`
    : "Opening hours to be confirmed.";

  // Work out the entry price.
  // If the market information has not loaded, show a confirmation message.
  // If the entry price is 0, explain that entry is free.
  const entry = !market
    ? "Entry price to be confirmed."
    : Number(market.entryPrice) === 0
      ? "No. Entry to the market is free for everyone."
      : `Entry is £${market.entryPrice}.`;

  // Return all the questions and their answers as an array of objects.
  return [
    { question: "When is the market open?", answer: `${dates}. ${hours}` },
    { question: "Where is the market?", answer: `${market?.location || "Paisley"}. The map page shows every stall, the Abbey Stage and the market essentials.` },
    { question: "Does it cost anything to get in?", answer: entry },
    { question: "Is the market accessible?", answer: "The map shows step-free routes throughout the market. Accessible toilets are in 3 locations, and there are accessible viewing areas at the Abbey Stage." },
    { question: "Where can I park?", answer: "There are 2 parking locations nearby. They are marked on the map." },
    { question: "Where do I find first aid or information?", answer: "First aid is at the Abbey entrance. The information point is at the main gate." },
    { question: "How do I save a favourite maker or event?", answer: "Create an account and sign in, then press the heart on a maker or the Save button on an event. Your saved items appear on the My visit page." },
    { question: "How do I leave feedback about a maker?", answer: "Sign in, open the maker's profile and use the visitor feedback form. Choose a rating from 1 to 5 and add a comment if you like." },
    { question: "How do I become a stallholder?", answer: "Create an account, then choose Become a stallholder at the bottom of any page and send your application. The market team reviews it, and your listing appears once it is approved. You can check the status on the My visit page." },
    { question: "I forgot my password. What do I do?", answer: "Choose Forgot password on the sign-in page and ask for a reset link. The link works once and expires after one hour." },
    { question: "What happens to my personal information?", answer: "The privacy notice at the bottom of any page explains what is stored and how it is used." },
  ];
}

// Main component for displaying the FAQ page.
export default function FAQ() {
  // Stores the market information retrieved from the API.
  // null means that the information has not loaded yet.
  const [market, setMarket] = useState(null);

  // Stores whatever the visitor types into the search box.
  const [search, setSearch] = useState("");

  // Runs once when the FAQ component first appears on the page.
  useEffect(() => {
    // Request the latest market information from the API.
    // setMarket saves the returned information in the market state.
    getMarketInfo().then(setMarket).catch(() => {}); // the FAQ still works without it
  }, []);

  // Remove spaces from the start and end of the search text
  // and convert it to lowercase to make searching easier.
  const words = search.trim().toLowerCase();

  // Build the FAQ list and filter it using the search text.
  // Both the question and answer are searched.
  const questions = buildQuestions(market).filter(
    (item) => `${item.question} ${item.answer}`.toLowerCase().includes(words)
  );

  return (
    <article style={{ maxWidth: 760, margin: "0 auto" }}>
      {/* Display the page title and short description. */}
      <PageHeader title="Frequently asked questions" subtitle="Quick answers for planning your visit." />

      {/* Search box for finding questions and answers. */}
      <label className="field" style={{ marginBottom: 20 }}>
        <span>Search the questions</span>
        <input
          className="input"
          type="search"
          placeholder="Try parking, stallholder or opening hours"
          value={search}
          // Update the search state whenever the visitor types.
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      {/* Display the matching questions in a card. */}
      <div className="card panel" style={{ display: "grid", gap: 14 }}>
        {questions.map((item) => (
          // Create a separate expandable section for each question.
          <details key={item.question} open={words !== ""}>
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>{item.question}</summary>
            <p className="muted" style={{ marginTop: 8 }}>{item.answer}</p>
          </details>
        ))}

        {/* Show a message if the search does not find any matching questions. */}
        {questions.length === 0 && <p className="muted">No questions match your search.</p>}
      </div>
    </article>
  );
}
