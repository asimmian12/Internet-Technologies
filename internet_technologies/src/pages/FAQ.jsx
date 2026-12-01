import { useEffect, useState } from "react";
import { PageHeader } from "../components/Ui.jsx";
import { getMarketInfo } from "../.config/api.js";

// Dates, hours and entry come from the market settings, so they are never out of date here
function buildQuestions(market) {
  const dates = market?.dateRange || "Market dates to be confirmed";
  const hours = market
    ? `Every day, ${market.opensAt} – ${market.closesAt}, with Fridays and Saturdays until ${market.weekendClosesAt}.`
    : "Opening hours to be confirmed.";
  const entry = !market
    ? "Entry price to be confirmed."
    : Number(market.entryPrice) === 0
      ? "No. Entry to the market is free for everyone."
      : `Entry is £${market.entryPrice}.`;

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

export default function FAQ() {
  const [market, setMarket] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getMarketInfo().then(setMarket).catch(() => {}); // the FAQ still works without it
  }, []);

  const words = search.trim().toLowerCase();
  const questions = buildQuestions(market).filter(
    (item) => `${item.question} ${item.answer}`.toLowerCase().includes(words)
  );

  return (
    <article style={{ maxWidth: 760, margin: "0 auto" }}>
      <PageHeader title="Frequently asked questions" subtitle="Quick answers for planning your visit." />

      <label className="field" style={{ marginBottom: 20 }}>
        <span>Search the questions</span>
        <input
          className="input"
          type="search"
          placeholder="Try parking, stallholder or opening hours"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      <div className="card panel" style={{ display: "grid", gap: 14 }}>
        {questions.map((item) => (
          <details key={item.question} open={words !== ""}>
            <summary style={{ cursor: "pointer", fontWeight: 600 }}>{item.question}</summary>
            <p className="muted" style={{ marginTop: 8 }}>{item.answer}</p>
          </details>
        ))}
        {questions.length === 0 && <p className="muted">No questions match your search.</p>}
      </div>
    </article>
  );
}