"use client";

import {
  ArrowRight,
  ChevronDown,
  CreditCard,
  Mic,
  Network,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import "./faq-section.css";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "voice-latency",
    question: "How fast does the voice interviewer respond?",
    answer:
      "RoundZero streams audio directly over WebSocket to Deepgram Nova-3, generates answers token-by-token, and synthesizes sentences in parallel with Deepgram Aura. Median silence-to-first-audio sits around 850–950 ms, and speech-aware barge-in cuts playback in under 10 ms when you interrupt.",
  },
  {
    id: "interview-types",
    question: "Which interview rounds can I practice?",
    answer:
      "You can run behavioral loops scored on STAR, technical deep-dives tailored to your resume and job description, and interactive system design sessions with a React Flow canvas and deterministic load simulator.",
  },
  {
    id: "system-design",
    question: "How does the system design arena grade my architecture?",
    answer:
      "First, a deterministic graph evaluator checks traffic flow, bottlenecks, and single points of failure across your nodes and edges. Then the AI evaluator streams specific trade-offs and upgrade recommendations tied to your exact diagram.",
  },
  {
    id: "resume-tailoring",
    question: "What happens when I upload my resume?",
    answer:
      "RoundZero parses your PDF or DOCX resume alongside the target role description to build tailored opening questions and follow-ups grounded in your real projects rather than generic scripts.",
  },
  {
    id: "billing",
    question: "Can I start free and cancel anytime?",
    answer:
      "Yes. The Free plan includes two AI mock interviews per month plus system design practice with no credit card required. Pro and Elite plans are billed through Stripe and can be upgraded, downgraded, or cancelled from billing settings.",
  },
  {
    id: "requirements",
    question: "Do I need any downloads or special hardware?",
    answer:
      "Just a modern browser, a microphone, and an internet connection. Headphones help keep playback clean during voice loops, with no desktop app required.",
  },
] as const;

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>("voice-latency");

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="faq-section bg-white py-16 sm:py-24 dark:bg-[#0a0a0a]"
    >
      <div className="mx-auto w-full max-w-[1060px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.74fr)_minmax(0,1.26fr)] lg:items-start lg:gap-16">
          <div className="min-w-0">
            <h2
              id="faq-heading"
              className="text-balance font-medium tracking-[-0.03em] leading-[1.12] text-[clamp(1.625rem,1.1rem+1.8vw,2.25rem)] text-neutral-900 dark:text-neutral-50"
            >
              Common questions.
            </h2>
            <p className="mt-3.5 max-w-[38ch] text-pretty text-[15px] leading-[1.58] text-neutral-500 sm:text-[16px] dark:text-neutral-400">
              How voice latency, barge-in, system design grading, and billing
              work in RoundZero.
            </p>

            <div className="mt-8 rounded-[18px] bg-[#f5f5f4] p-5 dark:bg-[#141414]">
              <p className="text-[14px] font-medium tracking-[-0.01em] text-neutral-900 dark:text-neutral-100">
                Jump straight into a loop
              </p>
              <p className="mt-1.5 text-pretty text-[13px] leading-[1.55] text-neutral-500 dark:text-neutral-400">
                Start free with two voice interviews per month, explore the
                system design arena, or review plan limits.
              </p>

              <ul className="mt-4 divide-y divide-black/[0.06] border-t border-black/[0.06] dark:divide-white/[0.07] dark:border-white/[0.07]">
                <li>
                  <Link
                    href="/dashboard/interview/create"
                    className="group flex items-center justify-between gap-3 rounded-lg py-2.5 text-[13px] font-medium text-neutral-900 transition-colors hover:text-accent-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:text-neutral-200 dark:hover:text-accent-400"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2.5">
                      <Mic
                        className="size-4 shrink-0 text-neutral-500 transition-colors group-hover:text-accent-600 dark:text-neutral-400 dark:group-hover:text-accent-400"
                        strokeWidth={1.75}
                      />
                      <span className="truncate">Start a voice interview</span>
                    </span>
                    <ArrowRight
                      className="size-3.5 shrink-0 text-neutral-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent-600 dark:text-neutral-500 dark:group-hover:text-accent-400"
                      strokeWidth={1.85}
                    />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/practice/design"
                    className="group flex items-center justify-between gap-3 rounded-lg py-2.5 text-[13px] font-medium text-neutral-900 transition-colors hover:text-accent-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:text-neutral-200 dark:hover:text-accent-400"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2.5">
                      <Network
                        className="size-4 shrink-0 text-neutral-500 transition-colors group-hover:text-accent-600 dark:text-neutral-400 dark:group-hover:text-accent-400"
                        strokeWidth={1.75}
                      />
                      <span className="truncate">Open system design arena</span>
                    </span>
                    <ArrowRight
                      className="size-3.5 shrink-0 text-neutral-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent-600 dark:text-neutral-500 dark:group-hover:text-accent-400"
                      strokeWidth={1.85}
                    />
                  </Link>
                </li>
                <li>
                  <Link
                    href="/pricing"
                    className="group flex items-center justify-between gap-3 rounded-lg pt-2.5 text-[13px] font-medium text-neutral-900 transition-colors hover:text-accent-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:text-neutral-200 dark:hover:text-accent-400"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2.5">
                      <CreditCard
                        className="size-4 shrink-0 text-neutral-500 transition-colors group-hover:text-accent-600 dark:text-neutral-400 dark:group-hover:text-accent-400"
                        strokeWidth={1.75}
                      />
                      <span className="truncate">Compare plans</span>
                    </span>
                    <ArrowRight
                      className="size-3.5 shrink-0 text-neutral-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent-600 dark:text-neutral-500 dark:group-hover:text-accent-400"
                      strokeWidth={1.85}
                    />
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="min-w-0 divide-y divide-black/[0.07] border-y border-black/[0.07] dark:divide-white/[0.08] dark:border-white/[0.08]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              const triggerId = `faq-trigger-${item.id}`;
              const panelId = `faq-panel-${item.id}`;

              return (
                <div key={item.id} className="min-w-0">
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="faq-trigger group flex w-full cursor-pointer items-center justify-between gap-5 py-5 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-500"
                  >
                    <span
                      className={cn(
                        "text-[15.5px] font-medium tracking-[-0.01em] sm:text-[16px]",
                        isOpen
                          ? "text-neutral-900 dark:text-neutral-50"
                          : "text-neutral-800 group-hover:text-neutral-950 dark:text-neutral-200 dark:group-hover:text-neutral-50",
                      )}
                    >
                      {item.question}
                    </span>

                    <ChevronDown
                      className={cn(
                        "faq-chevron size-4.5 shrink-0",
                        isOpen
                          ? "rotate-180 text-neutral-900 dark:text-neutral-100"
                          : "text-neutral-400 group-hover:text-neutral-700 dark:text-neutral-500 dark:group-hover:text-neutral-300",
                      )}
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                  </button>

                  <section
                    id={panelId}
                    aria-labelledby={triggerId}
                    data-open={isOpen}
                    aria-hidden={!isOpen}
                    inert={!isOpen || undefined}
                    className="faq-panel"
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-[65ch] pb-5 pe-8 text-pretty text-[14.5px] leading-[1.65] text-neutral-500 sm:text-[15px] dark:text-neutral-400">
                        {item.answer}
                      </p>
                    </div>
                  </section>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
