'use client';

import { useMemo, useState } from "react";
import { tarotDeck } from "@/data/tarotDeck";
import {
  DrawnCard,
  TarotSpread,
  tarotSpreads,
} from "@/lib/spreads";
import { generateReading, type GeneratedReading } from "@/lib/interpretation";

type ReadingState = {
  draws: DrawnCard[];
  reading: GeneratedReading;
  spread: TarotSpread;
};

const drawCards = (
  spread: TarotSpread,
  includeReversed: boolean
): DrawnCard[] => {
  const deck = [...tarotDeck];
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  const picks = deck.slice(0, spread.cardCount);

  return picks.map((card, index) => {
    const fallbackPosition = {
      id: `extra-${index + 1}`,
      label: `Carte ${index + 1}`,
      prompt: "Perspective complémentaire offerte par le tarot.",
    };
    return {
      card,
      position: spread.positions[index] ?? fallbackPosition,
      reversed: includeReversed ? Math.random() < 0.5 : false,
    };
  });
};

const formatCardKeywords = (keywords: string[]) =>
  keywords.slice(0, 3).join(" • ");

export default function Home() {
  const [question, setQuestion] = useState("");
  const [spreadId, setSpreadId] = useState(tarotSpreads[1]?.id ?? "three");
  const [includeReversed, setIncludeReversed] = useState(true);
  const [readingState, setReadingState] = useState<ReadingState | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const selectedSpread = useMemo(
    () => tarotSpreads.find((spread) => spread.id === spreadId) ?? tarotSpreads[0],
    [spreadId]
  );

  const handleDraw = () => {
    if (!selectedSpread) {
      return;
    }
    setIsDrawing(true);
    window.requestAnimationFrame(() => {
      const draws = drawCards(selectedSpread, includeReversed);
      const reading = generateReading(selectedSpread, draws, question);
      setReadingState({ draws, reading, spread: selectedSpread });
      setIsDrawing(false);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-amber-50 to-slate-100 text-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-10 lg:px-10">
        <header className="mb-10 space-y-4 border-b border-slate-200 pb-8">
          <div className="inline-flex items-center rounded-full bg-slate-900/90 px-4 py-1 text-sm font-semibold text-amber-100 shadow-lg shadow-rose-200/60">
            Outil de tirage Tarot de Marseille
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
            Explorez les variantes du Tarot de Marseille et laissez l&apos;IA éclairer votre tirage.
          </h1>
          <p className="max-w-3xl text-lg text-slate-700">
            Sélectionnez un tirage, posez votre question et recevez automatiquement une
            lecture détaillée. Chaque carte est interprétée dans son contexte pour relier les symboles
            à votre situation.
          </p>
        </header>

        <section className="grid gap-8 lg:grid-cols-[360px,1fr]">
          <aside className="space-y-6 rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-lg shadow-rose-200/50 backdrop-blur">
            <div className="space-y-2">
              <label className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Question ou intention (optionnelle)
              </label>
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Exemple : Quelle direction professionnelle choisir pour m'épanouir pleinement ?"
                rows={3}
                className="w-full rounded-xl border border-slate-300 bg-white/90 px-3 py-2 text-sm text-slate-800 shadow-inner outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                Choisir une variante de tirage
              </label>
              <div className="space-y-3">
                {tarotSpreads.map((spread) => (
                  <button
                    key={spread.id}
                    onClick={() => setSpreadId(spread.id)}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                      spreadId === spread.id
                        ? "border-amber-500 bg-amber-50 shadow-md"
                        : "border-slate-200 bg-white/80 hover:border-amber-300 hover:bg-amber-50/60"
                    }`}
                  >
                    <div className="flex justify-between">
                      <span className="text-base font-semibold text-slate-900">
                        {spread.name}
                      </span>
                      <span className="text-xs font-medium uppercase text-amber-600">
                        {spread.cardCount} carte{spread.cardCount > 1 ? "s" : ""}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{spread.description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white/80 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">Cartes renversées</p>
                <p className="text-xs text-slate-500">
                  Ajouter la possibilité de tirages inversés (énergies internes, résistances).
                </p>
              </div>
              <button
                onClick={() => setIncludeReversed((value) => !value)}
                className={`relative inline-flex h-6 w-12 items-center rounded-full transition ${
                  includeReversed ? "bg-amber-500" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${
                    includeReversed ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <button
              onClick={handleDraw}
              disabled={isDrawing}
              className="w-full rounded-xl bg-gradient-to-r from-amber-500 via-rose-500 to-slate-800 px-4 py-3 text-base font-semibold text-white shadow-lg shadow-rose-200/80 transition hover:from-amber-600 hover:via-rose-500 hover:to-slate-900 focus:ring-4 focus:ring-amber-200 disabled:cursor-wait disabled:opacity-80"
            >
              {isDrawing ? "Connexion au tarot..." : "Lancer le tirage"}
            </button>
          </aside>

          <section className="space-y-6">
            {!readingState ? (
              <div className="flex h-full min-h-[480px] flex-col items-center justify-center rounded-3xl border border-dashed border-amber-300 bg-white/70 p-12 text-center shadow-inner">
                <h2 className="text-2xl font-semibold text-amber-700">
                  Commencez par sélectionner un tirage puis lancez l&apos;exploration.
                </h2>
                <p className="mt-4 max-w-xl text-base text-slate-600">
                  Chaque lecture combine la tradition du Tarot de Marseille avec une analyse
                  générative : symboles majeurs, éléments dominants et nuances des cartes renversées.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-3 rounded-3xl border border-slate-200 bg-white/90 p-8 shadow-xl shadow-rose-200/60">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm uppercase tracking-[0.25em] text-amber-600">
                        {readingState.spread.name}
                      </p>
                      <h2 className="text-3xl font-bold text-slate-900">
                        {readingState.reading.headline}
                      </h2>
                    </div>
                    <button
                      onClick={handleDraw}
                      className="rounded-full border border-amber-500 px-4 py-2 text-sm font-semibold text-amber-600 hover:bg-amber-50"
                    >
                      Refaire un tirage
                    </button>
                  </div>
                  <p className="text-base leading-relaxed text-slate-700">
                    {readingState.reading.summary}
                  </p>
                  <ul className="grid gap-2 md:grid-cols-3">
                    {readingState.reading.focus.map((item, index) => (
                      <li
                        key={index}
                        className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-800 shadow-sm"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                  {readingState.draws.map((draw, index) => {
                    const cardFocus = readingState.reading.cards[index];
                    return (
                      <article
                        key={cardFocus.id}
                        className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white/90 p-6 shadow-lg shadow-amber-200/60"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs uppercase tracking-widest text-slate-500">
                              {draw.position.label}
                            </p>
                            <h3 className="mt-1 text-xl font-semibold text-slate-900">
                              {draw.card.name}
                              {draw.reversed ? " (Renversée)" : ""}
                            </h3>
                          </div>
                          <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-100">
                            {draw.card.arcana}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-500">
                          {draw.card.arcana === "Minor" && draw.card.suit
                            ? `${draw.card.rank} de ${draw.card.suit}`
                            : `${draw.card.rank}`}
                        </p>
                        <p className="mt-3 text-sm font-medium text-amber-700">
                          {formatCardKeywords(draw.card.keywords)}
                        </p>
                        <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                          {cardFocus.interpretation}
                        </p>
                        <div className="mt-4 grid gap-2 rounded-2xl bg-slate-100/70 p-4 text-sm text-slate-600">
                          <div>
                            <strong className="font-semibold text-slate-900">Upright :</strong>{" "}
                            {draw.card.meaning.upright}
                          </div>
                          <div>
                            <strong className="font-semibold text-slate-900">Renversée :</strong>{" "}
                            {draw.card.meaning.reversed}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </section>

        <footer className="mt-12 rounded-3xl border border-slate-200 bg-white/60 p-6 backdrop-blur">
          <div className="flex flex-col gap-3 text-sm text-slate-600 md:flex-row md:items-center md:justify-between">
            <p>
              Le Tarot de Marseille est ici interprété par un moteur symbolique combinant
              statistiques du tirage et lecture énergétique. Les messages sont générés à la demande
              et peuvent être sauvegardés ou partagés selon vos besoins.
            </p>
            <p className="font-semibold text-slate-700">
              Astreinte créative © {new Date().getFullYear()}
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
