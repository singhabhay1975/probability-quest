import React, { useState, useEffect, useMemo } from "react";
import {
  Trophy,
  Star,
  Lock,
  Check,
  X,
  Lightbulb,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Flame,
  Award,
  Sparkles,
  Home,
  BookOpen,
  Zap,
} from "lucide-react";

/* ============================================================
   PROBABILITY QUEST — A grade-11 probability learning game
   - 8 progressive lessons (basics → binomial)
   - Mix of MCQ, numeric, and step-by-step guided questions
   - Mix of curated and randomized practice
   - XP, levels, badges, streak gamification
   - Interactive Venn / Tree / Dice / Coin / Card visuals
   ============================================================ */

// ---------- Math helpers ----------
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
const simplify = (n, d) => {
  if (d === 0) return [n, d];
  const g = gcd(Math.abs(n), Math.abs(d));
  return [n / g, d / g];
};
const fracEqual = (input, num, den) => {
  if (input == null) return false;
  const s = String(input).trim().replace(/\s+/g, "");
  if (s === "") return false;
  // Direct fraction match
  const [sn, sd] = simplify(num, den);
  if (s === `${num}/${den}`) return true;
  if (s === `${sn}/${sd}`) return true;
  // Decimal match (within tolerance)
  const dec = num / den;
  const asNum = Number(s);
  if (!Number.isNaN(asNum)) {
    if (Math.abs(asNum - dec) < 0.001) return true;
  }
  // Slash form variations
  if (s.includes("/")) {
    const parts = s.split("/");
    if (parts.length === 2) {
      const a = Number(parts[0]);
      const b = Number(parts[1]);
      if (!Number.isNaN(a) && !Number.isNaN(b) && b !== 0) {
        if (Math.abs(a / b - dec) < 0.001) return true;
      }
    }
  }
  return false;
};
const intEqual = (input, target) => {
  const s = String(input).trim();
  const n = Number(s);
  return !Number.isNaN(n) && n === target;
};
const factorial = (n) => {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
};
const nPr = (n, r) => factorial(n) / factorial(n - r);
const nCr = (n, r) => factorial(n) / (factorial(r) * factorial(n - r));
const randInt = (lo, hi) => Math.floor(Math.random() * (hi - lo + 1)) + lo;

// ---------- Visual components ----------
function CoinVisual({ side = "?" }) {
  return (
    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-yellow-300 to-yellow-500 text-2xl font-bold text-yellow-900 shadow-lg border-4 border-yellow-200">
      {side}
    </div>
  );
}

function DieVisual({ value = "?" }) {
  return (
    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white text-3xl font-bold text-slate-800 shadow-lg border-4 border-slate-200">
      {value}
    </div>
  );
}

function CardVisual({ rank = "?", suit = "♠" }) {
  const red = suit === "♥" || suit === "♦";
  return (
    <div
      className={`inline-flex flex-col items-center justify-center w-14 h-20 rounded-lg bg-white shadow-lg border-2 border-slate-300 ${
        red ? "text-red-500" : "text-slate-800"
      }`}
    >
      <span className="text-lg font-bold leading-none">{rank}</span>
      <span className="text-2xl leading-none">{suit}</span>
    </div>
  );
}

function MarbleBag({ red = 0, blue = 0, green = 0 }) {
  const marbles = [];
  for (let i = 0; i < red; i++) marbles.push("red");
  for (let i = 0; i < blue; i++) marbles.push("blue");
  for (let i = 0; i < green; i++) marbles.push("green");
  return (
    <div className="flex flex-wrap gap-1 p-3 rounded-2xl bg-amber-100 border-2 border-amber-300 max-w-xs mx-auto">
      {marbles.map((c, i) => (
        <div
          key={i}
          className={`w-6 h-6 rounded-full shadow-inner ${
            c === "red"
              ? "bg-red-500"
              : c === "blue"
              ? "bg-blue-500"
              : "bg-green-500"
          }`}
        />
      ))}
    </div>
  );
}

function VennDiagram({
  setALabel = "A",
  setBLabel = "B",
  onlyA = "",
  onlyB = "",
  both = "",
  outside = "",
  highlight = "none", // 'A', 'B', 'union', 'intersection', 'none'
}) {
  const fill = (region) => {
    if (highlight === "A" && (region === "onlyA" || region === "both"))
      return "fill-purple-300";
    if (highlight === "B" && (region === "onlyB" || region === "both"))
      return "fill-pink-300";
    if (
      highlight === "union" &&
      (region === "onlyA" || region === "onlyB" || region === "both")
    )
      return "fill-yellow-300";
    if (highlight === "intersection" && region === "both")
      return "fill-green-300";
    return "fill-white";
  };
  return (
    <svg viewBox="0 0 320 200" className="w-full max-w-md mx-auto">
      <rect
        x="2"
        y="2"
        width="316"
        height="196"
        className="fill-slate-50 stroke-slate-300"
        strokeWidth="2"
      />
      {/* Rectangle label */}
      <text x="10" y="20" className="fill-slate-500 text-xs">
        S (sample space)
      </text>
      {/* Circle A */}
      <circle
        cx="120"
        cy="100"
        r="70"
        className={`${fill("onlyA")} stroke-purple-500`}
        strokeWidth="3"
        opacity="0.7"
      />
      {/* Circle B */}
      <circle
        cx="200"
        cy="100"
        r="70"
        className={`${fill("onlyB")} stroke-pink-500`}
        strokeWidth="3"
        opacity="0.7"
      />
      {/* Intersection overlay */}
      <clipPath id="vennIntersect">
        <circle cx="120" cy="100" r="70" />
      </clipPath>
      <circle
        cx="200"
        cy="100"
        r="70"
        className={`${fill("both")} stroke-pink-500`}
        strokeWidth="0"
        opacity="0.8"
        clipPath="url(#vennIntersect)"
      />
      {/* Labels */}
      <text
        x="80"
        y="105"
        textAnchor="middle"
        className="fill-purple-900 text-sm font-bold"
      >
        {onlyA}
      </text>
      <text
        x="160"
        y="105"
        textAnchor="middle"
        className="fill-slate-900 text-sm font-bold"
      >
        {both}
      </text>
      <text
        x="240"
        y="105"
        textAnchor="middle"
        className="fill-pink-900 text-sm font-bold"
      >
        {onlyB}
      </text>
      <text
        x="80"
        y="40"
        textAnchor="middle"
        className="fill-purple-700 text-base font-bold"
      >
        {setALabel}
      </text>
      <text
        x="240"
        y="40"
        textAnchor="middle"
        className="fill-pink-700 text-base font-bold"
      >
        {setBLabel}
      </text>
      {outside !== "" && (
        <text x="290" y="180" textAnchor="end" className="fill-slate-700 text-sm">
          outside: {outside}
        </text>
      )}
    </svg>
  );
}

function TreeDiagram({ branches = [] }) {
  // branches: [{ label, prob, children?: [{ label, prob }] }]
  const totalLeaves = branches.reduce(
    (acc, b) => acc + (b.children ? b.children.length : 1),
    0
  );
  const leafGap = 40;
  const height = Math.max(160, totalLeaves * leafGap + 40);
  let yCursor = 30;
  const rows = [];
  branches.forEach((b, bi) => {
    const childCount = b.children ? b.children.length : 1;
    const center = yCursor + ((childCount - 1) * leafGap) / 2;
    rows.push({
      type: "branch",
      label: b.label,
      prob: b.prob,
      x: 110,
      y: center,
      bi,
    });
    if (b.children) {
      b.children.forEach((c, ci) => {
        rows.push({
          type: "leaf",
          label: c.label,
          prob: c.prob,
          x: 240,
          y: yCursor,
          bi,
          ci,
          parentY: center,
        });
        yCursor += leafGap;
      });
    } else {
      yCursor += leafGap;
    }
  });
  return (
    <svg viewBox={`0 0 360 ${height}`} className="w-full max-w-lg mx-auto">
      {/* Root */}
      <circle cx="20" cy={height / 2} r="6" className="fill-slate-700" />
      {rows
        .filter((r) => r.type === "branch")
        .map((r, i) => (
          <g key={`b${i}`}>
            <line
              x1="20"
              y1={height / 2}
              x2={r.x}
              y2={r.y}
              className="stroke-purple-400"
              strokeWidth="2"
            />
            <text
              x={(20 + r.x) / 2}
              y={(height / 2 + r.y) / 2 - 5}
              textAnchor="middle"
              className="fill-purple-700 text-xs font-bold"
            >
              {r.prob}
            </text>
            <rect
              x={r.x}
              y={r.y - 14}
              width="60"
              height="28"
              rx="6"
              className="fill-purple-100 stroke-purple-500"
              strokeWidth="2"
            />
            <text
              x={r.x + 30}
              y={r.y + 5}
              textAnchor="middle"
              className="fill-purple-900 text-sm font-bold"
            >
              {r.label}
            </text>
          </g>
        ))}
      {rows
        .filter((r) => r.type === "leaf")
        .map((r, i) => (
          <g key={`l${i}`}>
            <line
              x1={170}
              y1={r.parentY}
              x2={r.x}
              y2={r.y}
              className="stroke-pink-400"
              strokeWidth="2"
            />
            <text
              x={(170 + r.x) / 2}
              y={(r.parentY + r.y) / 2 - 5}
              textAnchor="middle"
              className="fill-pink-700 text-xs font-bold"
            >
              {r.prob}
            </text>
            <rect
              x={r.x}
              y={r.y - 14}
              width="80"
              height="28"
              rx="6"
              className="fill-pink-100 stroke-pink-500"
              strokeWidth="2"
            />
            <text
              x={r.x + 40}
              y={r.y + 5}
              textAnchor="middle"
              className="fill-pink-900 text-sm font-bold"
            >
              {r.label}
            </text>
          </g>
        ))}
    </svg>
  );
}

// ---------- Curriculum ----------
// Each lesson: { id, title, emoji, color, concept, teaching: <ReactNode>, questions: [...] }
// Question types:
//   { type:'mcq',     prompt, options:[...], correct:idx, hint, explanation, visual? }
//   { type:'numeric', prompt, check:(input)=>bool, displayAnswer, hint, explanation, visual?, placeholder? }
//   { type:'guided',  prompt, steps:[ { prompt, options, correct, explanation } ], hint, explanation, visual? }
// Randomized questions: { type:'random', generator: () => question }

const LESSONS = [
  // ---------------- LESSON 1 ----------------
  {
    id: 1,
    title: "What is Probability?",
    emoji: "🎲",
    color: "from-purple-500 to-indigo-500",
    concept: "Basics: probability as a number between 0 and 1.",
    teaching: (
      <div className="space-y-3 text-slate-700">
        <p>
          <span className="font-bold">Probability</span> measures how likely an
          event is. It's always a number between <b>0</b> (impossible) and{" "}
          <b>1</b> (certain).
        </p>
        <div className="bg-white rounded-xl p-4 border-2 border-purple-200">
          <p className="font-mono text-center text-lg">
            P(event) ={" "}
            <span className="inline-block align-middle">
              <span className="block border-b-2 border-slate-700 px-2">
                favourable outcomes
              </span>
              <span className="block px-2">total outcomes</span>
            </span>
          </p>
        </div>
        <p>
          Example: A fair die has 6 equally likely outcomes. The probability of
          rolling a 3 is <b>1/6</b> because there is 1 favourable outcome out of
          6 total.
        </p>
        <p className="text-sm text-slate-500 italic">
          A probability can be written as a fraction (1/6), decimal (≈ 0.167),
          or percent (≈ 16.7%).
        </p>
      </div>
    ),
    questions: [
      {
        type: "mcq",
        prompt: "Which of these is NOT a possible value for a probability?",
        options: ["0", "1/2", "1", "1.5"],
        correct: 3,
        hint: "Probabilities are always between 0 and 1 inclusive.",
        explanation:
          "Probabilities live in [0, 1]. 1.5 is greater than 1, so it cannot be a probability.",
      },
      {
        type: "mcq",
        prompt: "You flip a fair coin. What is P(heads)?",
        options: ["0", "1/4", "1/2", "1"],
        correct: 2,
        visual: "coin",
        hint: "There is 1 heads outcome and 2 total outcomes.",
        explanation:
          "A fair coin has 2 equally likely outcomes (H, T). P(heads) = 1/2.",
      },
      {
        type: "numeric",
        prompt:
          "You roll a fair die. What is P(rolling a 4)? Enter as a fraction (e.g. 1/6).",
        check: (i) => fracEqual(i, 1, 6),
        displayAnswer: "1/6",
        visual: "die",
        hint: "1 favourable outcome out of 6.",
        explanation: "P(4) = 1/6 ≈ 0.167.",
        placeholder: "1/6",
      },
      {
        type: "guided",
        prompt:
          "A bag has 3 red and 5 blue marbles. You pick one without looking. Find P(red).",
        visual: { type: "marbles", red: 3, blue: 5 },
        steps: [
          {
            prompt: "Step 1: How many favourable outcomes (red marbles)?",
            options: ["3", "5", "8", "1"],
            correct: 0,
            explanation: "There are 3 red marbles.",
          },
          {
            prompt: "Step 2: How many total outcomes (total marbles)?",
            options: ["3", "5", "8", "15"],
            correct: 2,
            explanation: "Total = 3 red + 5 blue = 8 marbles.",
          },
          {
            prompt: "Step 3: Compute P(red) = favourable / total.",
            options: ["3/5", "3/8", "5/8", "8/3"],
            correct: 1,
            explanation: "P(red) = 3/8.",
          },
        ],
        hint: "Count reds, then total marbles, then divide.",
        explanation: "P(red) = 3/8.",
      },
      {
        type: "random",
        generator: () => {
          const r = randInt(2, 7);
          const b = randInt(2, 7);
          const t = r + b;
          const [sn, sd] = simplify(r, t);
          return {
            type: "numeric",
            prompt: `A bag contains ${r} red marbles and ${b} blue marbles. What is P(red)? Give the answer as a fraction in any form (e.g. ${r}/${t} or ${sn}/${sd}).`,
            check: (i) => fracEqual(i, r, t),
            displayAnswer: `${r}/${t} (= ${sn}/${sd})`,
            visual: { type: "marbles", red: r, blue: b },
            hint: `There are ${r} reds out of ${t} marbles total.`,
            explanation: `P(red) = ${r}/${t} = ${sn}/${sd}.`,
            placeholder: `${r}/${t}`,
          };
        },
      },
      {
        type: "random",
        generator: () => {
          const target = randInt(1, 6);
          return {
            type: "numeric",
            prompt: `You roll a fair die. What is P(rolling a ${target})? Enter as a fraction.`,
            check: (i) => fracEqual(i, 1, 6),
            displayAnswer: "1/6",
            visual: "die",
            hint: "Each face is equally likely.",
            explanation: `P(${target}) = 1/6.`,
            placeholder: "1/6",
          };
        },
      },
    ],
  },

  // ---------------- LESSON 2 ----------------
  {
    id: 2,
    title: "Sample Spaces",
    emoji: "🪙",
    color: "from-blue-500 to-cyan-500",
    concept: "Listing and counting all possible outcomes.",
    teaching: (
      <div className="space-y-3 text-slate-700">
        <p>
          The <b>sample space</b> S is the set of all possible outcomes of an
          experiment.
        </p>
        <p>
          For one coin: <span className="font-mono">S = {"{H, T}"}</span> — 2
          outcomes.
        </p>
        <p>
          For two coins:{" "}
          <span className="font-mono">S = {"{HH, HT, TH, TT}"}</span> — 4
          outcomes.
        </p>
        <div className="bg-blue-50 rounded-xl p-4 border-2 border-blue-200">
          <p className="font-bold text-blue-900">Counting trick:</p>
          <p>
            If you do step 1 in <b>m</b> ways and step 2 in <b>n</b> ways, total
            outcomes = <b>m × n</b> (the multiplication principle).
          </p>
        </div>
      </div>
    ),
    questions: [
      {
        type: "mcq",
        prompt: "How many outcomes are there when flipping 2 fair coins?",
        options: ["2", "3", "4", "8"],
        correct: 2,
        hint: "2 × 2 = ?",
        explanation: "Each coin has 2 outcomes. 2 × 2 = 4 total: HH, HT, TH, TT.",
      },
      {
        type: "numeric",
        prompt: "How many outcomes are there when rolling 2 fair dice?",
        check: (i) => intEqual(i, 36),
        displayAnswer: "36",
        hint: "6 outcomes per die.",
        explanation: "6 × 6 = 36.",
        placeholder: "36",
      },
      {
        type: "mcq",
        prompt:
          "You flip a coin and roll a die. Which is the correct sample space?",
        options: [
          "{H1, H2, H3, H4, H5, H6}",
          "{H, T, 1, 2, 3, 4, 5, 6}",
          "{H1, H2, H3, H4, H5, H6, T1, T2, T3, T4, T5, T6}",
          "{HT1, HT2, HT3, HT4, HT5, HT6}",
        ],
        correct: 2,
        hint: "Pair every coin outcome with every die outcome.",
        explanation:
          "There are 2 × 6 = 12 outcomes: H paired with 1-6 and T paired with 1-6.",
      },
      {
        type: "guided",
        prompt:
          "How many 4-digit PINs are possible if each digit can be 0–9 and digits may repeat?",
        steps: [
          {
            prompt: "Step 1: How many choices for the 1st digit?",
            options: ["1", "9", "10", "100"],
            correct: 2,
            explanation: "10 choices: 0–9.",
          },
          {
            prompt:
              "Step 2: How many choices for each of the remaining 3 digits?",
            options: ["10 each", "9 each", "1 each", "Decreasing"],
            correct: 0,
            explanation: "Repeats allowed → 10 each.",
          },
          {
            prompt: "Step 3: Total PINs?",
            options: ["40", "1000", "5000", "10000"],
            correct: 3,
            explanation: "10 × 10 × 10 × 10 = 10,000.",
          },
        ],
        hint: "Multiplication principle: 10 × 10 × 10 × 10.",
        explanation: "10,000 possible 4-digit PINs.",
      },
      {
        type: "random",
        generator: () => {
          const dice = randInt(2, 4);
          const ans = Math.pow(6, dice);
          return {
            type: "numeric",
            prompt: `How many outcomes are possible when rolling ${dice} fair dice?`,
            check: (i) => intEqual(i, ans),
            displayAnswer: `${ans}`,
            hint: `Each die has 6 outcomes. Compute 6^${dice}.`,
            explanation: `6^${dice} = ${ans}.`,
            placeholder: `${ans}`,
          };
        },
      },
    ],
  },

  // ---------------- LESSON 3 ----------------
  {
    id: 3,
    title: "Compound Events: Union & Intersection",
    emoji: "🎴",
    color: "from-pink-500 to-rose-500",
    concept: "Combining events with 'or' and 'and'.",
    teaching: (
      <div className="space-y-3 text-slate-700">
        <p>
          <b>Union (A ∪ B):</b> A or B (or both) happens.
        </p>
        <p>
          <b>Intersection (A ∩ B):</b> Both A and B happen.
        </p>
        <div className="bg-pink-50 rounded-xl p-4 border-2 border-pink-200">
          <p className="font-bold text-pink-900">Addition Rule:</p>
          <p className="font-mono text-center">
            P(A ∪ B) = P(A) + P(B) − P(A ∩ B)
          </p>
          <p className="text-sm mt-2">
            If A and B are <b>mutually exclusive</b> (cannot happen together),
            then P(A ∩ B) = 0 and P(A ∪ B) = P(A) + P(B).
          </p>
        </div>
        <VennDiagram
          setALabel="A"
          setBLabel="B"
          highlight="union"
          onlyA="A only"
          onlyB="B only"
          both="A∩B"
        />
      </div>
    ),
    questions: [
      {
        type: "mcq",
        prompt:
          "If P(A) = 0.4, P(B) = 0.5, and P(A ∩ B) = 0.2, what is P(A ∪ B)?",
        options: ["0.7", "0.9", "1.1", "0.2"],
        correct: 0,
        hint: "Use P(A) + P(B) − P(A ∩ B).",
        explanation: "0.4 + 0.5 − 0.2 = 0.7.",
      },
      {
        type: "mcq",
        prompt:
          "A standard 52-card deck. What is P(drawing a King OR a Queen)? They are mutually exclusive.",
        options: ["1/13", "2/13", "4/13", "8/13"],
        correct: 1,
        visual: "cards",
        hint: "4 Kings + 4 Queens = 8 favourable cards out of 52.",
        explanation: "P(K ∪ Q) = 4/52 + 4/52 = 8/52 = 2/13.",
      },
      {
        type: "numeric",
        prompt:
          "Roll a die. P(even) + P(>4) − P(even AND >4). Enter as a fraction.",
        check: (i) => fracEqual(i, 4, 6),
        displayAnswer: "4/6 = 2/3",
        visual: "die",
        hint: "Evens: {2,4,6}. >4: {5,6}. Even AND >4: {6}.",
        explanation: "3/6 + 2/6 − 1/6 = 4/6 = 2/3.",
        placeholder: "2/3",
      },
      {
        type: "guided",
        prompt:
          "In a class of 30 students, 18 like math, 14 like science, and 8 like both. How many like math OR science?",
        visual: {
          type: "venn",
          setALabel: "Math",
          setBLabel: "Sci",
          onlyA: "10",
          both: "8",
          onlyB: "6",
          outside: "6",
          highlight: "union",
        },
        steps: [
          {
            prompt: "Step 1: How many like ONLY math?",
            options: ["18", "10", "8", "14"],
            correct: 1,
            explanation: "18 − 8 (both) = 10.",
          },
          {
            prompt: "Step 2: How many like ONLY science?",
            options: ["14", "6", "8", "12"],
            correct: 1,
            explanation: "14 − 8 = 6.",
          },
          {
            prompt: "Step 3: Total who like math OR science?",
            options: ["32", "24", "30", "20"],
            correct: 1,
            explanation: "10 (only math) + 8 (both) + 6 (only sci) = 24.",
          },
        ],
        hint: "Use the addition rule on counts: |A ∪ B| = |A| + |B| − |A ∩ B|.",
        explanation: "18 + 14 − 8 = 24.",
      },
      {
        type: "random",
        generator: () => {
          const a = randInt(10, 25);
          const b = randInt(10, 25);
          const both = randInt(2, Math.min(a, b) - 1);
          const union = a + b - both;
          return {
            type: "numeric",
            prompt: `In a survey, ${a} people like coffee, ${b} like tea, and ${both} like both. How many like coffee OR tea?`,
            check: (i) => intEqual(i, union),
            displayAnswer: `${union}`,
            hint: "|A ∪ B| = |A| + |B| − |A ∩ B|.",
            explanation: `${a} + ${b} − ${both} = ${union}.`,
            placeholder: `${union}`,
          };
        },
      },
    ],
  },

  // ---------------- LESSON 4 ----------------
  {
    id: 4,
    title: "Conditional Probability",
    emoji: "🌳",
    color: "from-emerald-500 to-teal-500",
    concept: "P(A given B).",
    teaching: (
      <div className="space-y-3 text-slate-700">
        <p>
          <b>Conditional probability</b> is the probability of A happening{" "}
          <i>given that</i> B has already happened.
        </p>
        <div className="bg-emerald-50 rounded-xl p-4 border-2 border-emerald-200">
          <p className="font-mono text-center text-lg">
            P(A | B) = P(A ∩ B) / P(B)
          </p>
        </div>
        <p>
          Tree diagrams help: each branch's probability is conditional on the
          path taken to it. Multiply probabilities along a path to get the
          probability of the full sequence.
        </p>
        <TreeDiagram
          branches={[
            {
              label: "Rain",
              prob: "0.3",
              children: [
                { label: "Late", prob: "0.6" },
                { label: "On-time", prob: "0.4" },
              ],
            },
            {
              label: "No rain",
              prob: "0.7",
              children: [
                { label: "Late", prob: "0.1" },
                { label: "On-time", prob: "0.9" },
              ],
            },
          ]}
        />
      </div>
    ),
    questions: [
      {
        type: "mcq",
        prompt:
          "P(A) = 0.6, P(B) = 0.5, P(A ∩ B) = 0.3. What is P(A | B)?",
        options: ["0.3", "0.5", "0.6", "0.9"],
        correct: 2,
        hint: "P(A|B) = P(A ∩ B) / P(B).",
        explanation: "0.3 / 0.5 = 0.6.",
      },
      {
        type: "mcq",
        prompt:
          "From a standard deck, you draw a card. Given it is red, what is P(it is a heart)?",
        options: ["1/2", "1/4", "1/13", "1/26"],
        correct: 0,
        visual: "cards",
        hint: "26 red cards; 13 are hearts.",
        explanation: "P(♥ | red) = 13/26 = 1/2.",
      },
      {
        type: "numeric",
        prompt:
          "A bag has 4 red and 6 blue marbles. You draw 2 without replacement. P(2nd is blue | 1st was red)? Enter as a fraction.",
        check: (i) => fracEqual(i, 6, 9),
        displayAnswer: "6/9 = 2/3",
        hint: "After removing one red, 6 blue remain out of 9 total.",
        explanation: "6/9 = 2/3.",
        placeholder: "2/3",
      },
      {
        type: "guided",
        prompt:
          "30% chance it rains. If rain → 60% chance you're late. If no rain → 10% chance late. What is P(late AND rain)?",
        visual: {
          type: "tree",
          branches: [
            {
              label: "Rain",
              prob: "0.3",
              children: [
                { label: "Late", prob: "0.6" },
                { label: "On-time", prob: "0.4" },
              ],
            },
            {
              label: "No rain",
              prob: "0.7",
              children: [
                { label: "Late", prob: "0.1" },
                { label: "On-time", prob: "0.9" },
              ],
            },
          ],
        },
        steps: [
          {
            prompt: "Step 1: Identify the path 'Rain → Late'.",
            options: ["Both branches", "Top-top", "Top-bottom", "Bottom-top"],
            correct: 1,
            explanation: "Rain (top) then Late (top of that subtree).",
          },
          {
            prompt: "Step 2: Multiply along the path: 0.3 × 0.6 = ?",
            options: ["0.09", "0.18", "0.30", "0.60"],
            correct: 1,
            explanation: "0.3 × 0.6 = 0.18.",
          },
          {
            prompt: "Step 3: P(Late AND Rain) = ?",
            options: ["0.6", "0.18", "0.3", "0.9"],
            correct: 1,
            explanation: "0.18.",
          },
        ],
        hint: "Multiply along the rain → late path.",
        explanation: "P(rain AND late) = 0.3 × 0.6 = 0.18.",
      },
      {
        type: "random",
        generator: () => {
          const r = randInt(3, 6);
          const b = randInt(3, 6);
          const total = r + b;
          // P(2nd red | 1st red) = (r-1)/(total-1)
          return {
            type: "numeric",
            prompt: `A bag has ${r} red and ${b} blue marbles. You draw 2 without replacement. Given the 1st was red, what is P(2nd is red)? Enter as a fraction.`,
            check: (i) => fracEqual(i, r - 1, total - 1),
            displayAnswer: `${r - 1}/${total - 1}`,
            hint: `One red is gone, so ${r - 1} reds remain out of ${
              total - 1
            }.`,
            explanation: `(${r}−1)/(${total}−1) = ${r - 1}/${total - 1}.`,
            placeholder: `${r - 1}/${total - 1}`,
          };
        },
      },
    ],
  },

  // ---------------- LESSON 5 ----------------
  {
    id: 5,
    title: "Independent Events",
    emoji: "🔗",
    color: "from-amber-500 to-orange-500",
    concept: "Multiplication rule for independent events.",
    teaching: (
      <div className="space-y-3 text-slate-700">
        <p>
          Two events are <b>independent</b> if one happening does not affect the
          probability of the other.
        </p>
        <div className="bg-amber-50 rounded-xl p-4 border-2 border-amber-200">
          <p className="font-bold text-amber-900">Multiplication Rule:</p>
          <p className="font-mono text-center">
            P(A AND B) = P(A) × P(B)   (only if independent)
          </p>
        </div>
        <p>
          Example: flip a coin, then roll a die. P(H AND 6) = 1/2 × 1/6 = 1/12.
        </p>
      </div>
    ),
    questions: [
      {
        type: "mcq",
        prompt: "P(rolling a 6 twice in a row on a fair die)?",
        options: ["1/6", "1/12", "1/36", "2/6"],
        correct: 2,
        visual: "die",
        hint: "Multiply 1/6 × 1/6.",
        explanation: "1/6 × 1/6 = 1/36.",
      },
      {
        type: "numeric",
        prompt:
          "P(getting heads on a coin AND rolling an even on a die)? Enter as a fraction.",
        check: (i) => fracEqual(i, 1, 4),
        displayAnswer: "1/4",
        visual: "coin",
        hint: "1/2 × 3/6.",
        explanation: "1/2 × 3/6 = 1/2 × 1/2 = 1/4.",
        placeholder: "1/4",
      },
      {
        type: "mcq",
        prompt:
          "Are 'drawing a King' and 'drawing a Queen' from the SAME single draw of a card independent?",
        options: [
          "Yes, they don't affect each other",
          "No — they are mutually exclusive (one draw cannot be both)",
          "Yes — both have probability 4/52",
          "It depends on suit",
        ],
        correct: 1,
        hint:
          "Independent means P(A and B) = P(A)P(B). For one draw, P(K and Q) = 0.",
        explanation:
          "On a single card, you cannot get both a King and a Queen — so P(K ∩ Q) = 0, not P(K)P(Q). They are mutually exclusive, not independent.",
      },
      {
        type: "guided",
        prompt:
          "A spinner lands on red 1/3 of the time. You spin it 3 times. P(red all 3 times)?",
        steps: [
          {
            prompt: "Step 1: Are the spins independent?",
            options: ["Yes", "No"],
            correct: 0,
            explanation: "The spinner has no memory — each spin is independent.",
          },
          {
            prompt: "Step 2: Multiply the probabilities of each spin.",
            options: ["1/3 + 1/3 + 1/3", "(1/3)³", "3 × 1/3", "1 − 1/3"],
            correct: 1,
            explanation: "Independent → multiply.",
          },
          {
            prompt: "Step 3: (1/3)³ = ?",
            options: ["1/9", "1/27", "1/81", "3/9"],
            correct: 1,
            explanation: "1/3 × 1/3 × 1/3 = 1/27.",
          },
        ],
        hint: "Independent events → multiply.",
        explanation: "(1/3)³ = 1/27.",
      },
      {
        type: "random",
        generator: () => {
          const k = randInt(2, 5);
          const ans = Math.pow(2, k);
          return {
            type: "numeric",
            prompt: `You flip a fair coin ${k} times. P(all heads)? Enter as a fraction like 1/${ans}.`,
            check: (i) => fracEqual(i, 1, ans),
            displayAnswer: `1/${ans}`,
            visual: "coin",
            hint: `(1/2)^${k}.`,
            explanation: `(1/2)^${k} = 1/${ans}.`,
            placeholder: `1/${ans}`,
          };
        },
      },
    ],
  },

  // ---------------- LESSON 6 ----------------
  {
    id: 6,
    title: "Permutations",
    emoji: "🔢",
    color: "from-violet-500 to-fuchsia-500",
    concept: "Arrangements where order matters.",
    teaching: (
      <div className="space-y-3 text-slate-700">
        <p>
          A <b>permutation</b> is an arrangement of objects where order
          matters.
        </p>
        <div className="bg-violet-50 rounded-xl p-4 border-2 border-violet-200">
          <p className="font-mono text-center text-lg">
            ₙPᵣ = n! / (n − r)!
          </p>
          <p className="text-sm mt-2">
            Choose r items from n, with order. n! = n × (n−1) × … × 1, and 0! =
            1.
          </p>
        </div>
        <p>
          Example: How many ways can 3 friends (A, B, C) line up? 3! = 6: ABC,
          ACB, BAC, BCA, CAB, CBA.
        </p>
      </div>
    ),
    questions: [
      {
        type: "numeric",
        prompt: "How many ways can 5 people line up in a row? (Enter a number.)",
        check: (i) => intEqual(i, 120),
        displayAnswer: "120",
        hint: "5! = 5 × 4 × 3 × 2 × 1.",
        explanation: "5! = 120.",
        placeholder: "120",
      },
      {
        type: "mcq",
        prompt:
          "From 8 runners, how many ways can gold, silver, and bronze be awarded?",
        options: ["56", "336", "512", "40320"],
        correct: 1,
        hint: "₈P₃ = 8 × 7 × 6.",
        explanation: "8 × 7 × 6 = 336.",
      },
      {
        type: "numeric",
        prompt:
          "How many 3-letter 'words' (no repeats) can be made from the letters A, B, C, D, E?",
        check: (i) => intEqual(i, 60),
        displayAnswer: "60",
        hint: "₅P₃ = 5 × 4 × 3.",
        explanation: "5 × 4 × 3 = 60.",
        placeholder: "60",
      },
      {
        type: "guided",
        prompt:
          "How many ways to arrange the letters in 'MATH' if all letters are distinct?",
        steps: [
          {
            prompt: "Step 1: How many letters?",
            options: ["3", "4", "5", "6"],
            correct: 1,
            explanation: "M, A, T, H = 4.",
          },
          {
            prompt: "Step 2: Are the letters distinct?",
            options: ["Yes", "No"],
            correct: 0,
            explanation: "All 4 letters differ.",
          },
          {
            prompt: "Step 3: 4! = ?",
            options: ["12", "16", "24", "120"],
            correct: 2,
            explanation: "4 × 3 × 2 × 1 = 24.",
          },
        ],
        hint: "It's just 4! since all letters are distinct.",
        explanation: "4! = 24.",
      },
      {
        type: "random",
        generator: () => {
          const n = randInt(5, 8);
          const r = randInt(2, 4);
          const ans = nPr(n, r);
          return {
            type: "numeric",
            prompt: `From ${n} distinct items, how many ordered arrangements of ${r} items are possible? (Compute ₙPᵣ.)`,
            check: (i) => intEqual(i, ans),
            displayAnswer: `${ans}`,
            hint: `${n}! / (${n}−${r})! = ${n}P${r}.`,
            explanation: `${n}P${r} = ${ans}.`,
            placeholder: `${ans}`,
          };
        },
      },
    ],
  },

  // ---------------- LESSON 7 ----------------
  {
    id: 7,
    title: "Combinations",
    emoji: "🎯",
    color: "from-cyan-500 to-blue-500",
    concept: "Selections where order does NOT matter.",
    teaching: (
      <div className="space-y-3 text-slate-700">
        <p>
          A <b>combination</b> is a selection where order does <i>not</i>{" "}
          matter.
        </p>
        <div className="bg-cyan-50 rounded-xl p-4 border-2 border-cyan-200">
          <p className="font-mono text-center text-lg">
            ₙCᵣ = n! / (r! · (n−r)!)
          </p>
          <p className="text-sm mt-2">
            Also written as C(n, r) or "n choose r".
          </p>
        </div>
        <p>
          Example: Choosing 2 toppings from 4. Toppings {"{A,B}"} are the same
          as {"{B,A}"}. ₄C₂ = 6.
        </p>
      </div>
    ),
    questions: [
      {
        type: "numeric",
        prompt: "How many ways to choose 2 books from 5? (₅C₂)",
        check: (i) => intEqual(i, 10),
        displayAnswer: "10",
        hint: "5! / (2! · 3!).",
        explanation: "5C2 = 10.",
        placeholder: "10",
      },
      {
        type: "mcq",
        prompt: "From a 52-card deck, how many 5-card poker hands?",
        options: ["52", "2,598,960", "311,875,200", "120"],
        correct: 1,
        visual: "cards",
        hint: "₅₂C₅.",
        explanation: "52C5 = 2,598,960.",
      },
      {
        type: "mcq",
        prompt:
          "Which is larger: ₈P₃ or ₈C₃? (Pick the bigger one.)",
        options: ["₈P₃", "₈C₃", "They're equal", "Cannot tell"],
        correct: 0,
        hint: "Order matters → permutations are bigger by a factor of r!.",
        explanation:
          "₈P₃ = 336 and ₈C₃ = 56. Permutations are r! times larger.",
      },
      {
        type: "guided",
        prompt:
          "A pizza shop has 6 toppings. You choose 3 different toppings. How many possible pizzas?",
        steps: [
          {
            prompt: "Step 1: Does order matter?",
            options: ["Yes", "No"],
            correct: 1,
            explanation: "Pizza toppings — order doesn't matter.",
          },
          {
            prompt: "Step 2: Use combinations: ₆C₃ = 6! / (3! · 3!) = ?",
            options: ["10", "20", "60", "120"],
            correct: 1,
            explanation: "720 / (6 · 6) = 20.",
          },
          {
            prompt: "Step 3: How many possible pizzas?",
            options: ["10", "20", "60", "720"],
            correct: 1,
            explanation: "20.",
          },
        ],
        hint: "Use ₆C₃, not ₆P₃.",
        explanation: "6C3 = 20.",
      },
      {
        type: "random",
        generator: () => {
          const n = randInt(5, 9);
          const r = randInt(2, Math.min(4, n - 1));
          const ans = nCr(n, r);
          return {
            type: "numeric",
            prompt: `Choose ${r} items from ${n} (order doesn't matter). How many ways? (₍${n}₎C₍${r}₎)`,
            check: (i) => intEqual(i, ans),
            displayAnswer: `${ans}`,
            hint: `${n}! / (${r}! · (${n}−${r})!).`,
            explanation: `${n}C${r} = ${ans}.`,
            placeholder: `${ans}`,
          };
        },
      },
    ],
  },

  // ---------------- LESSON 8 ----------------
  {
    id: 8,
    title: "Binomial Probability",
    emoji: "🎰",
    color: "from-rose-500 to-red-500",
    concept: "Repeated independent trials with two outcomes.",
    teaching: (
      <div className="space-y-3 text-slate-700">
        <p>
          A <b>binomial experiment</b> has:
        </p>
        <ul className="list-disc pl-6 space-y-1">
          <li>n independent trials</li>
          <li>each trial has 2 outcomes (success or failure)</li>
          <li>probability of success p is constant</li>
        </ul>
        <div className="bg-rose-50 rounded-xl p-4 border-2 border-rose-200">
          <p className="font-mono text-center text-lg">
            P(X = k) = ₙCₖ · pᵏ · (1−p)ⁿ⁻ᵏ
          </p>
        </div>
        <p>
          Example: flip a fair coin 4 times. P(exactly 2 heads) = ₄C₂ ·
          (1/2)² · (1/2)² = 6/16 = 3/8.
        </p>
      </div>
    ),
    questions: [
      {
        type: "mcq",
        prompt:
          "Flip a fair coin 4 times. P(exactly 2 heads)?",
        options: ["1/4", "3/8", "1/2", "6/16 (= 3/8)"],
        correct: 3,
        visual: "coin",
        hint: "₄C₂ × (1/2)⁴ = 6/16.",
        explanation: "₄C₂ × (1/2)² × (1/2)² = 6 × 1/16 = 6/16 = 3/8.",
      },
      {
        type: "numeric",
        prompt:
          "Flip a fair coin 5 times. P(exactly 3 heads)? Enter as a fraction.",
        check: (i) => fracEqual(i, 10, 32),
        displayAnswer: "10/32 = 5/16",
        hint: "₅C₃ × (1/2)⁵.",
        explanation: "10 × 1/32 = 10/32 = 5/16.",
        placeholder: "5/16",
      },
      {
        type: "mcq",
        prompt:
          "A free-throw shooter makes 80% of shots. He takes 5 shots. P(makes all 5)? (Round to 3 decimals.)",
        options: ["0.328", "0.500", "0.800", "0.020"],
        correct: 0,
        hint: "(0.8)⁵.",
        explanation: "(0.8)⁵ ≈ 0.328.",
      },
      {
        type: "guided",
        prompt:
          "A multiple-choice test: 4 questions, 4 choices each, you guess randomly. P(exactly 2 correct)?",
        steps: [
          {
            prompt: "Step 1: What is p (probability of one correct guess)?",
            options: ["1/4", "1/2", "1/3", "1"],
            correct: 0,
            explanation: "1 of 4 choices.",
          },
          {
            prompt: "Step 2: How many ways to get exactly 2 right out of 4?",
            options: ["2", "4", "6", "12"],
            correct: 2,
            explanation: "₄C₂ = 6.",
          },
          {
            prompt:
              "Step 3: P(X=2) = ₄C₂ · (1/4)² · (3/4)² = 6 · 1/16 · 9/16 = ?",
            options: ["54/256", "27/128", "Both", "9/16"],
            correct: 2,
            explanation: "54/256 simplifies to 27/128. Both answers are equal.",
          },
        ],
        hint: "P(X=2) = ₄C₂ · (1/4)² · (3/4)².",
        explanation: "P(X=2) = 6 · 1/16 · 9/16 = 54/256 = 27/128 ≈ 0.211.",
      },
      {
        type: "random",
        generator: () => {
          const n = randInt(3, 6);
          const k = randInt(1, n - 1);
          const num = nCr(n, k);
          const den = Math.pow(2, n);
          return {
            type: "numeric",
            prompt: `Flip a fair coin ${n} times. P(exactly ${k} heads)? Enter as a fraction (any equivalent form is fine).`,
            check: (i) => fracEqual(i, num, den),
            displayAnswer: `${num}/${den}`,
            hint: `₍${n}₎C₍${k}₎ × (1/2)^${n}.`,
            explanation: `${n}C${k} × (1/2)^${n} = ${num}/${den}.`,
            placeholder: `${num}/${den}`,
          };
        },
      },
    ],
  },
];

// ---------- Badges ----------
const BADGE_DEFS = [
  {
    id: "first-steps",
    label: "First Steps",
    emoji: "👣",
    desc: "Complete your first lesson",
    test: ({ completed }) => completed.length >= 1,
  },
  {
    id: "venn-master",
    label: "Venn Master",
    emoji: "⭕",
    desc: "Conquer compound events",
    test: ({ completed }) => completed.includes(3),
  },
  {
    id: "conditional-pro",
    label: "Conditional Pro",
    emoji: "🌳",
    desc: "Master conditional probability",
    test: ({ completed }) => completed.includes(4),
  },
  {
    id: "counting-king",
    label: "Counting King",
    emoji: "👑",
    desc: "Finish permutations and combinations",
    test: ({ completed }) =>
      completed.includes(6) && completed.includes(7),
  },
  {
    id: "streak-star",
    label: "Streak Star",
    emoji: "🔥",
    desc: "Get 5 correct answers in a row",
    test: ({ bestStreak }) => bestStreak >= 5,
  },
  {
    id: "perfectionist",
    label: "Perfectionist",
    emoji: "💎",
    desc: "Score 100% on a lesson",
    test: ({ perfectLessons }) => perfectLessons.length >= 1,
  },
  {
    id: "binomial-boss",
    label: "Binomial Boss",
    emoji: "🎰",
    desc: "Beat the binomial lesson",
    test: ({ completed }) => completed.includes(8),
  },
  {
    id: "probability-pro",
    label: "Probability Pro",
    emoji: "🏆",
    desc: "Complete EVERY lesson",
    test: ({ completed }) => completed.length === LESSONS.length,
  },
];

// ---------- XP / Level system ----------
const xpForLevel = (level) =>
  // Level 1 = 0 XP, Level 2 = 50, Level 3 = 120, ...
  Math.round(50 * (level - 1) + 10 * (level - 1) * (level - 2));
const levelForXp = (xp) => {
  let lvl = 1;
  while (xpForLevel(lvl + 1) <= xp) lvl++;
  return lvl;
};

// ============================================================
//                  MAIN APP COMPONENT
// ============================================================
export default function ProbabilityQuest() {
  const [screen, setScreen] = useState("home"); // 'home' | 'lesson' | 'quiz' | 'levelComplete' | 'badges'
  const [lessonId, setLessonId] = useState(null);
  const [xp, setXp] = useState(0);
  const [completed, setCompleted] = useState([]); // lesson ids
  const [perfectLessons, setPerfectLessons] = useState([]); // lesson ids with 100%
  const [bestStreak, setBestStreak] = useState(0);
  const [unlockedBadges, setUnlockedBadges] = useState([]);
  const [newBadge, setNewBadge] = useState(null);

  // Re-evaluate badge unlocks any time the relevant state changes
  useEffect(() => {
    const ctx = { completed, bestStreak, perfectLessons };
    BADGE_DEFS.forEach((b) => {
      if (!unlockedBadges.includes(b.id) && b.test(ctx)) {
        setUnlockedBadges((u) => [...u, b.id]);
        setNewBadge(b);
        setTimeout(() => setNewBadge(null), 4000);
      }
    });
  }, [completed, bestStreak, perfectLessons]); // eslint-disable-line

  const level = levelForXp(xp);
  const xpThis = xp - xpForLevel(level);
  const xpNext = xpForLevel(level + 1) - xpForLevel(level);

  const goHome = () => {
    setScreen("home");
    setLessonId(null);
  };

  const startLesson = (id) => {
    setLessonId(id);
    setScreen("lesson");
  };

  const startQuiz = () => setScreen("quiz");

  const finishQuiz = ({ correct, total, perfect, maxStreak }) => {
    if (!completed.includes(lessonId)) {
      setCompleted((c) => [...c, lessonId]);
    }
    if (perfect && !perfectLessons.includes(lessonId)) {
      setPerfectLessons((p) => [...p, lessonId]);
    }
    if (maxStreak > bestStreak) {
      setBestStreak(maxStreak);
    }
    setScreen("levelComplete");
  };

  const addXp = (amt) => setXp((x) => x + amt);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-indigo-100 via-pink-100 to-amber-100 text-slate-800">
      {/* HEADER BAR */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={goHome}
            className="flex items-center gap-2 font-extrabold text-lg bg-gradient-to-r from-purple-600 to-pink-600 text-transparent bg-clip-text"
          >
            <span className="text-2xl">🎲</span>
            Probability Quest
          </button>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-yellow-400 to-amber-500 text-white font-bold shadow-sm"
              title={`Level ${level}`}
            >
              <Star className="w-4 h-4" />
              <span className="text-sm">Lvl {level}</span>
            </div>
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold shadow-sm"
              title={`${xp} XP`}
            >
              <Zap className="w-4 h-4" />
              <span className="text-sm">{xp} XP</span>
            </div>
            <button
              onClick={() => setScreen("badges")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border-2 border-slate-200 hover:border-amber-400 transition shadow-sm"
              title="Badges"
            >
              <Trophy className="w-4 h-4 text-amber-500" />
              <span className="text-sm font-bold">
                {unlockedBadges.length}/{BADGE_DEFS.length}
              </span>
            </button>
          </div>
        </div>
        {/* XP progress to next level */}
        <div className="max-w-4xl mx-auto px-4 pb-2">
          <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all"
              style={{
                width: `${Math.min(100, (xpThis / Math.max(1, xpNext)) * 100)}%`,
              }}
            />
          </div>
          <div className="text-xs text-slate-500 mt-1 text-right">
            {xpThis}/{xpNext} XP to Level {level + 1}
          </div>
        </div>
      </header>

      {/* NEW BADGE TOAST */}
      {newBadge && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div className="bg-gradient-to-r from-amber-400 via-pink-400 to-purple-500 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border-4 border-white">
            <span className="text-3xl">{newBadge.emoji}</span>
            <div>
              <div className="font-extrabold text-sm">Badge unlocked!</div>
              <div className="text-xs">{newBadge.label}</div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN */}
      <main className="max-w-4xl mx-auto p-4 sm:p-6">
        {screen === "home" && (
          <HomeScreen
            completed={completed}
            onStart={startLesson}
            xp={xp}
            level={level}
            badges={unlockedBadges}
          />
        )}
        {screen === "lesson" && lessonId && (
          <LessonScreen
            lesson={LESSONS.find((l) => l.id === lessonId)}
            onBack={goHome}
            onStartQuiz={startQuiz}
          />
        )}
        {screen === "quiz" && lessonId && (
          <QuizScreen
            key={lessonId}
            lesson={LESSONS.find((l) => l.id === lessonId)}
            onFinish={finishQuiz}
            onBack={() => setScreen("lesson")}
            addXp={addXp}
          />
        )}
        {screen === "levelComplete" && lessonId && (
          <LevelCompleteScreen
            lesson={LESSONS.find((l) => l.id === lessonId)}
            nextLesson={LESSONS.find((l) => l.id === lessonId + 1)}
            onHome={goHome}
            onNext={() => {
              const next = LESSONS.find((l) => l.id === lessonId + 1);
              if (next) {
                startLesson(next.id);
              } else {
                goHome();
              }
            }}
          />
        )}
        {screen === "badges" && (
          <BadgesScreen unlocked={unlockedBadges} onBack={goHome} />
        )}
      </main>

      <footer className="text-center text-xs text-slate-400 pb-6 mt-8">
        Mastery through practice
      </footer>
    </div>
  );
}

// ============================================================
//                       HOME SCREEN
// ============================================================
function HomeScreen({ completed, onStart, xp, level, badges }) {
  return (
    <div>
      {/* Hero */}
      <div className="rounded-3xl bg-gradient-to-br from-purple-600 via-pink-500 to-amber-400 text-white p-6 sm:p-8 shadow-xl mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">
          Welcome to Probability Quest!
        </h1>
        <p className="opacity-90 mb-4">
          Master probability one level at a time. Earn XP, collect badges, and
          climb to Probability Pro.
        </p>
        <div className="flex flex-wrap gap-3 text-sm">
          <Stat icon={<Star className="w-4 h-4" />} label={`Level ${level}`} />
          <Stat icon={<Zap className="w-4 h-4" />} label={`${xp} XP`} />
          <Stat
            icon={<Trophy className="w-4 h-4" />}
            label={`${badges.length}/${BADGE_DEFS.length} badges`}
          />
          <Stat
            icon={<Check className="w-4 h-4" />}
            label={`${completed.length}/${LESSONS.length} lessons`}
          />
        </div>
      </div>

      {/* Lesson map */}
      <h2 className="text-xl font-extrabold mb-4 text-slate-700">
        Your Journey
      </h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {LESSONS.map((lesson, idx) => {
          const isDone = completed.includes(lesson.id);
          const isUnlocked =
            idx === 0 || completed.includes(LESSONS[idx - 1].id);
          return (
            <button
              key={lesson.id}
              disabled={!isUnlocked}
              onClick={() => onStart(lesson.id)}
              className={`relative text-left rounded-3xl p-5 transition-all shadow-md hover:shadow-xl ${
                isUnlocked
                  ? `bg-gradient-to-br ${lesson.color} text-white hover:scale-[1.02]`
                  : "bg-slate-200 text-slate-500 cursor-not-allowed"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="text-5xl">{lesson.emoji}</div>
                <div className="flex-1">
                  <div className="text-xs uppercase tracking-wide opacity-80">
                    Lesson {lesson.id}
                  </div>
                  <div className="font-extrabold text-lg leading-tight">
                    {lesson.title}
                  </div>
                  <div className="text-sm opacity-90 mt-1">
                    {lesson.concept}
                  </div>
                </div>
                <div>
                  {isDone ? (
                    <div className="rounded-full bg-white/30 p-1.5">
                      <Check className="w-5 h-5" />
                    </div>
                  ) : !isUnlocked ? (
                    <Lock className="w-5 h-5" />
                  ) : (
                    <ArrowRight className="w-5 h-5" />
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ icon, label }) {
  return (
    <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 font-bold">
      {icon}
      <span>{label}</span>
    </div>
  );
}

// ============================================================
//                      LESSON SCREEN
// ============================================================
function LessonScreen({ lesson, onBack, onStartQuiz }) {
  return (
    <div>
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to map
      </button>

      <div
        className={`rounded-3xl bg-gradient-to-br ${lesson.color} text-white p-6 mb-6 shadow-lg`}
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="text-5xl">{lesson.emoji}</div>
          <div>
            <div className="text-xs uppercase tracking-wide opacity-80">
              Lesson {lesson.id}
            </div>
            <h2 className="text-2xl font-extrabold">{lesson.title}</h2>
          </div>
        </div>
        <p className="opacity-95 text-sm">{lesson.concept}</p>
      </div>

      <div className="bg-white rounded-3xl shadow-md p-6 mb-6">
        <div className="flex items-center gap-2 text-slate-700 font-bold mb-3">
          <BookOpen className="w-5 h-5" /> Concept
        </div>
        {lesson.teaching}
      </div>

      <div className="text-center">
        <button
          onClick={onStartQuiz}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-extrabold px-8 py-4 rounded-full shadow-lg hover:scale-105 transition"
        >
          Start Practice <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

// ============================================================
//                       QUIZ SCREEN
// ============================================================
function QuizScreen({ lesson, onFinish, onBack, addXp }) {
  // Resolve random questions ONCE per quiz attempt
  const questions = useMemo(
    () =>
      lesson.questions.map((q) =>
        q.type === "random" ? q.generator() : q
      ),
    [lesson]
  );

  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [usedHintCount, setUsedHintCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);

  const handleAnswered = ({ correct, usedHint }) => {
    if (correct) {
      const reward = usedHint ? 5 : 10;
      addXp(reward);
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > maxStreak) setMaxStreak(newStreak);
      // streak bonus every 3
      if (newStreak > 0 && newStreak % 3 === 0) addXp(5);
      setCorrectCount((c) => c + 1);
      if (usedHint) setUsedHintCount((c) => c + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      const perfect =
        correctCount === questions.length && usedHintCount === 0;
      onFinish({
        correct: correctCount,
        total: questions.length,
        perfect,
        maxStreak,
      });
    } else {
      setIdx((i) => i + 1);
    }
  };

  const q = questions[idx];

  return (
    <div>
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-2"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Progress + streak */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-slate-600 font-bold">
          Question {idx + 1} of {questions.length}
        </div>
        {streak >= 2 && (
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-bold text-sm">
            <Flame className="w-4 h-4" /> {streak} streak
          </div>
        )}
      </div>
      <div className="h-2 w-full bg-slate-200 rounded-full mb-6 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all"
          style={{ width: `${((idx + 1) / questions.length) * 100}%` }}
        />
      </div>

      <Question
        key={idx}
        q={q}
        onAnswered={handleAnswered}
        onNext={handleNext}
        last={idx + 1 >= questions.length}
      />
    </div>
  );
}

// ============================================================
//                  QUESTION RENDERER
// ============================================================
function Question({ q, onAnswered, onNext, last }) {
  const [hintShown, setHintShown] = useState(false);
  const [phase, setPhase] = useState("answer"); // 'answer' | 'reveal'
  const [wasCorrect, setWasCorrect] = useState(null);

  const handleResult = (correct) => {
    setWasCorrect(correct);
    setPhase("reveal");
    onAnswered({ correct, usedHint: hintShown });
  };

  return (
    <div className="bg-white rounded-3xl shadow-md p-6">
      {/* visual */}
      {q.visual && <QuestionVisual visual={q.visual} />}

      <div className="text-lg font-bold text-slate-800 mb-4">{q.prompt}</div>

      {phase === "answer" && (
        <>
          {q.type === "mcq" && (
            <McqAnswer q={q} onResult={handleResult} />
          )}
          {q.type === "numeric" && (
            <NumericAnswer q={q} onResult={handleResult} />
          )}
          {q.type === "guided" && (
            <GuidedAnswer q={q} onResult={handleResult} />
          )}

          {/* Hint */}
          <div className="mt-4">
            {!hintShown ? (
              <button
                onClick={() => setHintShown(true)}
                className="inline-flex items-center gap-1.5 text-amber-700 hover:text-amber-900 text-sm font-bold"
              >
                <Lightbulb className="w-4 h-4" /> Need a hint? (−5 XP)
              </button>
            ) : (
              <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-3 text-amber-900 text-sm flex gap-2">
                <Lightbulb className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-bold">Hint:</span> {q.hint}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {phase === "reveal" && (
        <div
          className={`mt-2 rounded-2xl p-4 border-2 ${
            wasCorrect
              ? "bg-emerald-50 border-emerald-300"
              : "bg-rose-50 border-rose-300"
          }`}
        >
          <div className="flex items-center gap-2 font-extrabold mb-1">
            {wasCorrect ? (
              <>
                <Check className="w-5 h-5 text-emerald-600" />
                <span className="text-emerald-700">Correct!</span>
              </>
            ) : (
              <>
                <X className="w-5 h-5 text-rose-600" />
                <span className="text-rose-700">Not quite.</span>
              </>
            )}
          </div>
          <div className="text-slate-700 text-sm">{q.explanation}</div>
          {q.displayAnswer && (
            <div className="text-slate-600 text-sm mt-1">
              <span className="font-bold">Answer:</span> {q.displayAnswer}
            </div>
          )}
          <div className="mt-4 flex justify-end">
            <button
              onClick={onNext}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold px-5 py-2 rounded-full shadow hover:scale-105 transition"
            >
              {last ? "Finish" : "Next"} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function QuestionVisual({ visual }) {
  if (visual === "coin")
    return (
      <div className="flex gap-2 justify-center mb-4">
        <CoinVisual side="H" />
        <CoinVisual side="T" />
      </div>
    );
  if (visual === "die")
    return (
      <div className="flex gap-2 justify-center mb-4">
        {["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"].map((d, i) => (
          <DieVisual key={i} value={d} />
        ))}
      </div>
    );
  if (visual === "cards")
    return (
      <div className="flex gap-1 justify-center mb-4 flex-wrap">
        <CardVisual rank="A" suit="♠" />
        <CardVisual rank="K" suit="♥" />
        <CardVisual rank="Q" suit="♦" />
        <CardVisual rank="J" suit="♣" />
      </div>
    );
  if (typeof visual === "object") {
    if (visual.type === "marbles")
      return (
        <div className="mb-4">
          <MarbleBag
            red={visual.red || 0}
            blue={visual.blue || 0}
            green={visual.green || 0}
          />
        </div>
      );
    if (visual.type === "venn")
      return (
        <div className="mb-4">
          <VennDiagram
            setALabel={visual.setALabel}
            setBLabel={visual.setBLabel}
            onlyA={visual.onlyA}
            onlyB={visual.onlyB}
            both={visual.both}
            outside={visual.outside}
            highlight={visual.highlight}
          />
        </div>
      );
    if (visual.type === "tree")
      return (
        <div className="mb-4">
          <TreeDiagram branches={visual.branches} />
        </div>
      );
  }
  return null;
}

// ---------- Answer renderers ----------
function McqAnswer({ q, onResult }) {
  const [selected, setSelected] = useState(null);
  return (
    <div className="space-y-2">
      {q.options.map((opt, i) => {
        const isSel = selected === i;
        return (
          <button
            key={i}
            onClick={() => {
              if (selected != null) return;
              setSelected(i);
              onResult(i === q.correct);
            }}
            disabled={selected != null}
            className={`w-full text-left rounded-2xl p-3 border-2 transition font-bold ${
              isSel
                ? i === q.correct
                  ? "bg-emerald-100 border-emerald-400"
                  : "bg-rose-100 border-rose-400"
                : selected != null && i === q.correct
                ? "bg-emerald-50 border-emerald-300"
                : "bg-slate-50 border-slate-200 hover:border-purple-400 hover:bg-purple-50"
            }`}
          >
            <span className="inline-block w-6 mr-2 text-slate-500">
              {String.fromCharCode(65 + i)}.
            </span>
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function NumericAnswer({ q, onResult }) {
  const [val, setVal] = useState("");
  const [submitted, setSubmitted] = useState(false);
  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          inputMode="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          disabled={submitted}
          placeholder={q.placeholder || "your answer"}
          className="flex-1 px-4 py-3 rounded-2xl border-2 border-slate-200 focus:border-purple-400 outline-none text-lg font-mono"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !submitted && val.trim() !== "") {
              setSubmitted(true);
              onResult(q.check(val));
            }
          }}
        />
        <button
          onClick={() => {
            if (submitted || val.trim() === "") return;
            setSubmitted(true);
            onResult(q.check(val));
          }}
          disabled={submitted || val.trim() === ""}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold disabled:opacity-50"
        >
          Submit
        </button>
      </div>
    </div>
  );
}

function GuidedAnswer({ q, onResult }) {
  const [stepIdx, setStepIdx] = useState(0);
  const [stepResults, setStepResults] = useState([]); // bool[]
  const [picked, setPicked] = useState(null);
  const [showStepReveal, setShowStepReveal] = useState(false);

  const step = q.steps[stepIdx];

  const choose = (i) => {
    if (picked != null) return;
    setPicked(i);
    setShowStepReveal(true);
    setStepResults((r) => [...r, i === step.correct]);
  };

  const next = () => {
    if (stepIdx + 1 >= q.steps.length) {
      // overall correct only if every step was correct
      const allCorrect = [...stepResults].every(Boolean);
      onResult(allCorrect);
    } else {
      setStepIdx((s) => s + 1);
      setPicked(null);
      setShowStepReveal(false);
    }
  };

  return (
    <div>
      <div className="text-sm text-slate-500 mb-2">
        Step {stepIdx + 1} of {q.steps.length}
      </div>
      <div className="font-bold text-slate-800 mb-3">{step.prompt}</div>
      <div className="space-y-2">
        {step.options.map((opt, i) => {
          const isSel = picked === i;
          return (
            <button
              key={i}
              onClick={() => choose(i)}
              disabled={picked != null}
              className={`w-full text-left rounded-2xl p-3 border-2 transition font-bold ${
                isSel
                  ? i === step.correct
                    ? "bg-emerald-100 border-emerald-400"
                    : "bg-rose-100 border-rose-400"
                  : picked != null && i === step.correct
                  ? "bg-emerald-50 border-emerald-300"
                  : "bg-slate-50 border-slate-200 hover:border-purple-400 hover:bg-purple-50"
              }`}
            >
              <span className="inline-block w-6 mr-2 text-slate-500">
                {String.fromCharCode(65 + i)}.
              </span>
              {opt}
            </button>
          );
        })}
      </div>
      {showStepReveal && (
        <div className="mt-3 bg-slate-50 border-2 border-slate-200 rounded-xl p-3 text-slate-700 text-sm">
          <div className="font-bold mb-1">
            {picked === step.correct ? "✅ Right!" : "❌ Not this time."}
          </div>
          {step.explanation}
          <div className="mt-3 flex justify-end">
            <button
              onClick={next}
              className="inline-flex items-center gap-1 bg-slate-700 text-white text-sm px-3 py-1.5 rounded-full"
            >
              {stepIdx + 1 >= q.steps.length ? "See result" : "Next step"}{" "}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
//                  LEVEL COMPLETE SCREEN
// ============================================================
function LevelCompleteScreen({ lesson, nextLesson, onHome, onNext }) {
  return (
    <div className="text-center">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white p-8 shadow-xl mb-6">
        <div className="text-6xl mb-3 animate-bounce">🎉</div>
        <h2 className="text-3xl font-extrabold">Lesson Complete!</h2>
        <p className="opacity-95 mt-1">
          You finished <b>{lesson.title}</b>.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full font-bold">
          <Sparkles className="w-5 h-5" /> Great work!
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-3">
        <button
          onClick={onHome}
          className="inline-flex items-center justify-center gap-2 bg-white border-2 border-slate-200 text-slate-700 font-bold px-6 py-3 rounded-full shadow hover:border-purple-400 transition"
        >
          <Home className="w-4 h-4" /> Map
        </button>
        <button
          onClick={onNext}
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-extrabold px-6 py-3 rounded-full shadow-lg hover:scale-105 transition"
        >
          {nextLesson ? `Next: ${nextLesson.title}` : "Back to map"}{" "}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// ============================================================
//                       BADGES SCREEN
// ============================================================
function BadgesScreen({ unlocked, onBack }) {
  return (
    <div>
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <div className="rounded-3xl bg-gradient-to-br from-amber-400 to-pink-500 text-white p-6 mb-6 shadow-lg">
        <div className="flex items-center gap-3">
          <Trophy className="w-10 h-10" />
          <div>
            <h2 className="text-2xl font-extrabold">Your Badges</h2>
            <p className="opacity-95 text-sm">
              {unlocked.length} of {BADGE_DEFS.length} unlocked
            </p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {BADGE_DEFS.map((b) => {
          const got = unlocked.includes(b.id);
          return (
            <div
              key={b.id}
              className={`rounded-2xl p-4 text-center shadow-md border-2 transition ${
                got
                  ? "bg-white border-amber-300"
                  : "bg-slate-100 border-slate-200 opacity-60"
              }`}
            >
              <div className={`text-4xl mb-1 ${got ? "" : "grayscale"}`}>
                {b.emoji}
              </div>
              <div className="font-extrabold text-slate-800 text-sm">
                {b.label}
              </div>
              <div className="text-xs text-slate-500 mt-1">{b.desc}</div>
              {got ? (
                <div className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <Check className="w-3 h-3" /> Earned
                </div>
              ) : (
                <div className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500">
                  <Lock className="w-3 h-3" /> Locked
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
