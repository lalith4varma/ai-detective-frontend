import StartCaseButton from "@/components/StartCaseButton";

// Home page. A Server Component: plain HTML, no JavaScript needed,
// except for the StartCaseButton (a Client Component) inside it.

const STEPS = [
  {
    icon: "🔍",
    title: "Search the rooms",
    text: "Six rooms, five clues. Some point to the killer, one points the wrong way.",
  },
  {
    icon: "💬",
    title: "Question the suspects",
    text: "Ask where they were and what they saw. Everyone tells a story. One of them is lying.",
  },
  {
    icon: "⚖️",
    title: "Make your accusation",
    text: "Name the killer, the motive and the method. You only get one chance.",
  },
];

const SAMPLE_SUSPECTS = [
  { initials: "RK", name: "Ravi Kumar", job: "Journalist", tone: "bg-sky-100 text-sky-800" },
  { initials: "AB", name: "Anna Brown", job: "Doctor", tone: "bg-emerald-100 text-emerald-800" },
  { initials: "TH", name: "Tom Hill", job: "Engineer", tone: "bg-amber-100 text-amber-800" },
  { initials: "SP", name: "Sara Patel", job: "Lawyer", tone: "bg-rose-100 text-rose-800" },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-600">
            <span className="size-1.5 rounded-full bg-indigo-500" />
            A new mystery every time you play
          </p>

          <h1 className="mt-5 text-5xl font-bold tracking-tight text-stone-900 sm:text-6xl">
            AI Detective
          </h1>

          <p className="mt-5 max-w-lg text-lg leading-8 text-stone-600">
            Someone was found dead at 9:40 PM. Four people were in the building.
            Search for clues, question every suspect, and catch the one who is
            lying.
          </p>

          <div className="mt-8">
            <StartCaseButton size="large" />
          </div>
        </div>

        {/* A preview of the case file, so visitors see what the game looks like. */}
        <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
          <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-2 rounded-2xl border border-stone-200 bg-stone-50" />
          <div className="relative rounded-2xl border border-stone-200 bg-white p-6 shadow-xl shadow-stone-200/60">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-stone-400">
                Case file #0427
              </p>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                Open
              </span>
            </div>
            <p className="mt-3 text-xl font-semibold">The Sunrise Hotel Case</p>
            <p className="mt-1 text-sm text-stone-500">
              Priya Shah was found dead in the Library at 9:40 PM.
            </p>

            <ul className="mt-5 space-y-2">
              {SAMPLE_SUSPECTS.map((s) => (
                <li
                  key={s.name}
                  className="flex items-center gap-3 rounded-xl border border-stone-100 p-2.5"
                >
                  <span
                    className={`grid size-9 place-items-center rounded-full text-xs font-bold ${s.tone}`}
                  >
                    {s.initials}
                  </span>
                  <span className="text-sm font-medium">{s.name}</span>
                  <span className="ml-auto text-xs text-stone-500">{s.job}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3">
              <p className="text-xs font-semibold text-amber-900">🔍 New clue · Library</p>
              <p className="mt-1 font-mono text-xs leading-5 text-amber-900/80">
                A press ID card with a broken neck strap.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-stone-200 bg-stone-50">
        <ol className="mx-auto grid max-w-6xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-stone-200 bg-white p-6">
              <p className="text-2xl" aria-hidden="true">
                {step.icon}
              </p>
              <p className="mt-3 text-sm font-semibold text-indigo-600">Step {index + 1}</p>
              <p className="mt-1 font-semibold">{step.title}</p>
              <p className="mt-2 text-sm leading-6 text-stone-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
