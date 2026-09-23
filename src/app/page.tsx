"use client";
import { useState, useEffect } from "react";

const QUOTES = [
  { text: "Do not take life too seriously. You will not get out alive.", author: "Elbert Hubbard" },
  { text: "The best revenge is massive success.", author: "Frank Sinatra" },
  { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
  { text: "Almost everything will work again if you unplug it for a few minutes, including you.", author: "Anne Lamott" },
  { text: "The quieter you become, the more you are able to hear.", author: "Rumi" },
];

export default function Home() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saved, setSaved] = useState<{ text: string; author: string }[]>([]);
  const [reflection, setReflection] = useState("");
  const [reflectionPrompt, setReflectionPrompt] = useState("");
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    setDateStr(new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date()));
    try {
      const stored = localStorage.getItem("between-lines-saved");
      if (stored) setSaved(JSON.parse(stored));
    } catch {}
  }, []);

  const saveQuote = (quote: { text: string; author: string }) => {
    const isSaved = saved.some(q => q.text === quote.text);
    let newSaved;
    if (isSaved) {
      newSaved = saved.filter(q => q.text !== quote.text);
    } else {
      newSaved = [...saved, quote];
    }
    setSaved(newSaved);
    localStorage.setItem("between-lines-saved", JSON.stringify(newSaved));
  };

  const handleReflect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflection.trim()) return;
    try {
      const res = await fetch("/api/quote-reflection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reflection, quote: QUOTES[currentIndex] })
      });
      if (res.ok) {
        const data = await res.json();
        setReflectionPrompt(data.prompt);
      } else {
        setReflectionPrompt("What would protecting that quieter moment look like today?");
      }
    } catch {
      setReflectionPrompt("What detail in this thought deserves one more minute?");
    }
  };

  const currentQuote = QUOTES[currentIndex];
  const isSaved = saved.some(q => q.text === currentQuote.text);

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900 p-8 font-sans selection:bg-neutral-200">
      <header className="max-w-2xl mx-auto flex justify-between items-center mb-16">
        <div className="font-serif font-bold text-lg tracking-tight">Between <span className="italic font-normal">Lines</span></div>
      </header>

      <section className="max-w-2xl mx-auto mb-24">
        <div className="flex justify-between items-center mb-8 text-sm text-neutral-500 uppercase tracking-widest font-medium">
          <p>A daily pause</p>
          <time>{dateStr}</time>
        </div>
        
        <h1 className="text-4xl sm:text-5xl font-serif mb-12 leading-tight">
          Words to keep<br /><em className="italic text-neutral-600">close.</em>
        </h1>

        <div className="bg-white p-8 sm:p-12 shadow-sm rounded-2xl mb-8 border border-neutral-100">
          <blockquote className="text-2xl sm:text-3xl leading-relaxed mb-6 font-serif">
            "{currentQuote.text}"
          </blockquote>
          <p className="text-neutral-500 font-medium">
            — {currentQuote.author}
          </p>
          
          <div className="mt-12 flex items-center justify-between border-t border-neutral-100 pt-6">
            <span className="text-sm font-mono text-neutral-400">
              {String(currentIndex + 1).padStart(2, "0")} / {String(QUOTES.length).padStart(2, "0")}
            </span>
            <button 
              onClick={() => {
                navigator.clipboard.writeText(`"${currentQuote.text}" — ${currentQuote.author}`);
              }}
              className="text-sm font-medium hover:text-neutral-600 transition-colors"
            >
              Copy quote
            </button>
          </div>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => setCurrentIndex((c) => (c + 1) % QUOTES.length)}
            className="flex-1 bg-neutral-900 text-white rounded-full py-4 font-medium hover:bg-neutral-800 transition-colors"
          >
            Another one
          </button>
          <button 
            onClick={() => saveQuote(currentQuote)}
            className="flex-1 bg-neutral-100 rounded-full py-4 font-medium hover:bg-neutral-200 transition-colors flex items-center justify-center gap-2"
          >
            <span>{isSaved ? "★" : "☆"}</span> {isSaved ? "Saved to shelf" : "Save this one"}
          </button>
        </div>
      </section>

      <section className="max-w-2xl mx-auto mb-24 bg-white p-8 rounded-2xl border border-neutral-100">
        <div className="mb-8">
          <p className="text-sm text-neutral-500 uppercase tracking-widest font-medium mb-2">A quieter prompt</p>
          <h2 className="text-2xl font-serif">Stay with this thought.</h2>
        </div>
        
        <form onSubmit={handleReflect} className="space-y-4">
          <label htmlFor="reflection" className="block text-sm font-medium text-neutral-700">What does it bring up?</label>
          <div className="flex gap-4">
            <input 
              id="reflection"
              type="text" 
              value={reflection}
              onChange={e => setReflection(e.target.value)}
              className="flex-1 rounded-xl border border-neutral-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-neutral-900"
              placeholder="It reminds me to slow down..."
              maxLength={180}
              required
            />
            <button type="submit" className="bg-neutral-900 text-white px-6 rounded-xl font-medium hover:bg-neutral-800 transition-colors">
              Reflect
            </button>
          </div>
        </form>
        {reflectionPrompt && (
          <div className="mt-6 p-4 bg-neutral-50 rounded-xl text-neutral-700 border border-neutral-100">
            {reflectionPrompt}
          </div>
        )}
      </section>

      <section className="max-w-2xl mx-auto mb-24">
        <div className="flex justify-between items-end mb-8">
          <div>
            <p className="text-sm text-neutral-500 uppercase tracking-widest font-medium mb-2">Your shelf</p>
            <h2 className="text-2xl font-serif">Saved for later.</h2>
          </div>
          <span className="text-sm font-medium text-neutral-500">{saved.length} saved</span>
        </div>
        
        <div className="space-y-4">
          {saved.length === 0 ? (
            <p className="text-neutral-500 bg-neutral-100/50 p-8 rounded-2xl text-center border border-neutral-100">Nothing here yet. Save a quote when it meets you at the right time.</p>
          ) : (
            saved.map((q, i) => (
              <article key={i} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm">
                <blockquote className="text-lg font-serif mb-3">"{q.text}"</blockquote>
                <footer className="text-sm text-neutral-500 font-medium">— {q.author}</footer>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
