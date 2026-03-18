import { useEffect, useId, useRef, useState } from 'react'
import mermaid from 'mermaid'
import carezLogo from '../img/carez.png'

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'what-i-saw-in-the-field', label: 'What I saw in the field' },
  { id: 'buyer-types', label: 'Buyer types' },
  { id: 'problem', label: 'Problem' },
  { id: 'product-decision', label: 'Product decision' },
  { id: 'what-i-built', label: 'What I built' },
  { id: 'functional-requirements', label: 'Functional requirements' },
  { id: 'what-i-did-not-build', label: 'What I did not build' },
  { id: 'launch', label: 'Launch' },
  { id: 'what-changed-after-rollout', label: 'What changed after rollout' },
  { id: 'what-stayed-hard', label: 'What stayed hard' },
  { id: 'why-this-mattered', label: 'Why this mattered' },
  { id: 'closing', label: 'Closing' },
] as const

const MERMAID_OLD = `flowchart TD
  A[Customer inquiry]
  B[Discovery call]
  C[Founder writes notes]
  D[Founder translates notes into a spec]
  E[Data team reviews and finds gaps]
  F[Follow up with customer]
  G[Spec changes]
  H[Pilot starts with partial clarity]
  A --> B --> C --> D --> E --> F --> G --> H`

const MERMAID_NEW = `flowchart TD
  A[Customer inquiry] --> B[Structured intake]
  B --> C[Draft spec generated]
  C --> D[Internal review]
  D --> E[Locked spec]
  E --> F[Delivery handoff]
  F --> G[Production]`

let mermaidReady = false
function ensureMermaid() {
  if (mermaidReady) return
  mermaid.initialize({
    startOnLoad: false,
    theme: 'base',
    securityLevel: 'loose',
    themeVariables: {
      background: '#ffffff',
      mainBkg: '#f4f4f5',
      secondaryColor: '#fafafa',
      tertiaryColor: '#e4e4e7',
      primaryBorderColor: '#a1a1aa',
      lineColor: '#64748b',
      primaryTextColor: '#18181b',
      secondaryTextColor: '#3f3f46',
      fontFamily: 'ui-sans-serif, system-ui, sans-serif',
      fontSize: '12px',
    },
    flowchart: {
      curve: 'linear',
      padding: 6,
      nodeSpacing: 20,
      rankSpacing: 24,
      useMaxWidth: true,
      htmlLabels: true,
    },
  })
  mermaidReady = true
}

function MermaidBlock({ definition }: { definition: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const baseId = useId().replace(/:/g, '')

  useEffect(() => {
    ensureMermaid()
    let cancelled = false
    const diagramId = `mm-${baseId}-${Math.random().toString(36).slice(2, 9)}`

    mermaid
      .render(diagramId, definition)
      .then(({ svg }) => {
        if (!cancelled && wrapRef.current) {
          wrapRef.current.innerHTML = svg
        }
      })
      .catch(() => {
        if (!cancelled && wrapRef.current) {
          wrapRef.current.textContent = 'Diagram could not render.'
        }
      })

    return () => {
      cancelled = true
    }
  }, [definition, baseId])

  return (
    <div
      ref={wrapRef}
      className="mermaid-wrap flex min-h-[4rem] justify-center overflow-x-auto py-2 [&_svg]:max-w-full"
      role="img"
      aria-label="Workflow diagram"
    />
  )
}

const FR_ROWS: [string, string][] = [
  ['FR 01', 'Request must include data modality.'],
  ['FR 02', 'Request must include clinical domain and target conditions.'],
  ['FR 03', 'Request must include volume and distribution constraints where relevant.'],
  ['FR 04', 'Request must include annotation requirements where relevant.'],
  ['FR 05', 'Request must include compliance context.'],
  ['FR 06', 'Request must include delivery timeline and output format.'],
  ['FR 07', 'System must store each request in a standardized schema.'],
  ['FR 08', 'System must generate a structured dataset spec from submitted fields.'],
  ['FR 09', 'Internal reviewer must be able to view, edit, and approve the spec.'],
  ['FR 10', 'Approved specs must be locked before delivery handoff.'],
  ['FR 11', 'Locked specs must be sent to the data team with all required parameters attached.'],
  ['FR 12', 'System must track request status from submission through delivery.'],
  ['FR 13', 'Request history must be stored and searchable internally.'],
]

export default function App() {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id)

  useEffect(() => {
    const ids = SECTIONS.map((s) => s.id)
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (els.length === 0) return

    const lastId = SECTIONS[SECTIONS.length - 1].id

    const onScroll = () => {
      const nearBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 80
      if (nearBottom) setActiveId(lastId)
    }

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        root: null,
        rootMargin: '-12% 0px -55% 0px',
        threshold: [0, 0.1, 0.25, 0.5],
      }
    )

    els.forEach((el) => obs.observe(el))
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      obs.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900">
      <div className="spec-shell mx-auto max-w-5xl px-4 pb-10 pt-6 sm:px-6">
        <header className="border-b border-zinc-300 pb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <img
                src={carezLogo}
                alt="Carez"
                className="mt-0.5 h-7 w-auto max-w-[140px] shrink-0 object-contain object-left"
                width={140}
                height={28}
              />
              <div className="min-w-0">
              <h1 className="text-lg font-semibold tracking-tight text-zinc-900">
                Carez AI Product Writing Sample
              </h1>
              <p className="mt-0.5 max-w-2xl text-sm text-zinc-600">
                Structured Intake and Scoping for Enterprise Synthetic Data Requests
              </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="print-hidden shrink-0 rounded border border-zinc-300 bg-white px-2 py-1 text-xs text-zinc-700 hover:bg-zinc-100"
            >
              Print to PDF
            </button>
          </div>

          <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-1 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex gap-2">
              <dt className="shrink-0 text-zinc-500">Author</dt>
              <dd className="text-zinc-800">Rayan</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 text-zinc-500">Type</dt>
              <dd className="text-zinc-800">Product writing sample</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 text-zinc-500">Status</dt>
              <dd className="text-zinc-800">Rolled out</dd>
            </div>
            <div className="flex gap-2 sm:col-span-2">
              <dt className="shrink-0 text-zinc-500">Source</dt>
              <dd className="text-zinc-800">Real customer workflow</dd>
            </div>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
              <dt className="shrink-0 text-zinc-500">Based on</dt>
              <dd className="text-zinc-800">400+ discovery and demo calls</dd>
            </div>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
              <dt className="shrink-0 text-zinc-500">Customers</dt>
              <dd className="text-zinc-800">
                30+ design partners, pilots, and enterprise prospects
              </dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-zinc-200 pt-2">
            <p className="text-[11px] text-zinc-500">Worked with teams from</p>
            <p className="mt-1 flex flex-wrap gap-1.5">
              {['FDA', 'NHS', 'Bayer', 'Later stage health tech teams'].map((t) => (
                <span
                  key={t}
                  className="inline-block rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[11px] text-zinc-700"
                >
                  {t}
                </span>
              ))}
            </p>
          </div>
        </header>

        <div className="flex gap-8 pt-6 lg:gap-10">
          <aside
            className="spec-sidebar print-avoid-break hidden w-44 shrink-0 lg:block"
            aria-label="Table of contents"
          >
            <nav className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto text-xs">
              <p className="mb-2 font-medium text-zinc-500">Contents</p>
              <ul className="space-y-1 border-l border-zinc-200">
                {SECTIONS.map(({ id, label }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className={`block border-l-2 py-0.5 pl-2 -ml-px text-left leading-snug transition-colors ${
                        activeId === id
                          ? 'border-slate-500 font-medium text-zinc-900'
                          : 'border-transparent text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <main className="spec-main min-w-0 flex-1 text-sm leading-snug text-zinc-800">
            <article>
              <section id="overview" className="scroll-mt-6 border-b border-zinc-200 pb-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Overview
                </h2>
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p>
                    Carez AI sold synthetic medical datasets to enterprise buyers across pharma,
                    health systems, biotech, and health tech. Teams used them for model training,
                    internal validation, regulatory work, and R&amp;D.
                  </p>
                  <p>
                    I led sales and product for about 18 months. During that time, I ran 400+
                    discovery and demo calls and worked across 30+ design partners, pilots, and
                    enterprise prospects. Many of those conversations involved teams from
                    organizations like FDA, NHS, Bayer, and later stage health tech companies.
                  </p>
                  <p>The data itself was not the main issue. Demand was real, and buyers were interested.</p>
                  <p>The bottleneck was not demand. It was translation.</p>
                  <p>
                    A customer would explain what they wanted on a call. I would take notes, turn
                    those notes into an internal spec, then walk the data team through it. The spec
                    was often incomplete. The team would ask follow up questions. I would go back to
                    the customer. Requirements would shift. Scope would drift. The cycle repeated.
                  </p>
                  <p>This worked when we had a small number of design partners. It broke once volume increased.</p>
                  <p>
                    This document explains the problem I saw, the product I built to fix it, how I
                    rolled it out, and what changed after launch.
                  </p>
                </div>
              </section>

              <section
                id="what-i-saw-in-the-field"
                className="scroll-mt-6 border-b border-zinc-200 py-5"
              >
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  What I saw in the field
                </h2>
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p>Across 400+ calls, the same pattern kept showing up.</p>
                  <p>
                    Customers usually had a real need, but they rarely described it in a form the
                    data team could use directly. They would describe the business goal, the
                    clinical use case, or the deadline, but not the actual production inputs needed
                    to scope a dataset cleanly.
                  </p>
                  <p>
                    A technical lead might say they needed synthetic imaging data for model
                    training, but leave out cohort splits, pathology distribution, annotation
                    structure, or output format.
                  </p>
                  <p>
                    A business or innovation lead might be clear on urgency and budget, but not know
                    the difference between a useful request and a vague one.
                  </p>
                  <p>
                    A clinical or regulatory stakeholder might be precise on the clinical
                    definition, but not care about data schema, delivery format, or internal
                    workflow constraints.
                  </p>
                  <p>So even when the buyer was sophisticated, the request often arrived fragmented.</p>
                  <p>That created four repeated problems.</p>
                  <p>
                    First, scoping took too long. What should have taken days often took weeks.
                  </p>
                  <p>
                    Second, the internal spec was too dependent on me. I was acting as the layer
                    between customer language and production language.
                  </p>
                  <p>Third, requirements changed too late. The first version of the ask was rarely the final one.</p>
                  <p>
                    Fourth, trust dropped when timing slipped. Enterprise buyers were usually fine
                    with complexity. They were less fine with ambiguity.
                  </p>
                  <p>A meaningful share of slowed or stalled deals traced back to this scoping problem.</p>
                </div>
              </section>

              <section id="buyer-types" className="scroll-mt-6 border-b border-zinc-200 py-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Buyer types
                </h2>
                <div className="space-y-3 text-[13px] leading-relaxed">
                  <p>
                    Three buyer types kept showing up, and each described the same request
                    differently.
                  </p>
                  <div>
                    <h3 className="mb-1 font-semibold text-zinc-900">Technical buyer</h3>
                    <p>
                      Usually knew modality, format, and parts of the ML need. Often less clear on
                      clinical and compliance constraints.
                    </p>
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold text-zinc-900">Business buyer</h3>
                    <p>
                      Usually clear on use case, urgency, and commercial value. Rarely clear on
                      exact data parameters.
                    </p>
                  </div>
                  <div>
                    <h3 className="mb-1 font-semibold text-zinc-900">Clinical or regulatory buyer</h3>
                    <p>
                      Usually clear on definitions, risk, and regulatory context. Less involved in
                      output format, pipeline details, or handoff requirements.
                    </p>
                  </div>
                  <p>
                    No single conversation gave us everything we needed. Different people held
                    different parts of the truth. That meant each enterprise request required
                    multiple rounds of clarification before the team could begin confidently.
                  </p>
                </div>
              </section>

              <section id="problem" className="scroll-mt-6 border-b border-zinc-200 py-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Problem
                </h2>
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p>The problem was not whether we could sell synthetic data.</p>
                  <p>
                    The problem was whether we could turn real customer demand into a clean internal
                    spec fast enough to keep the deal moving and the team aligned.
                  </p>
                  <p className="font-medium text-zinc-900">At the time, the workflow looked like this:</p>
                  <ol className="list-decimal space-y-0.5 pl-5 text-zinc-700">
                    <li>Customer inquiry</li>
                    <li>Discovery call</li>
                    <li>Founder writes notes</li>
                    <li>Founder translates notes into a spec</li>
                    <li>Data team reviews and finds gaps</li>
                    <li>Follow up with customer</li>
                    <li>Spec changes</li>
                    <li>Pilot starts with partial clarity</li>
                  </ol>
                  <p>The more customers we had, the more fragile this became.</p>
                  <p>The system had four clear weaknesses.</p>
                  <ul className="list-disc space-y-1 pl-5">
                    <li>
                      <strong className="font-semibold text-zinc-900">Founder dependency.</strong> I
                      was the only person who could reliably translate the ask.
                    </li>
                    <li>
                      <strong className="font-semibold text-zinc-900">Incomplete specs.</strong>{' '}
                      Specs were written from memory, notes, and follow up threads.
                    </li>
                    <li>
                      <strong className="font-semibold text-zinc-900">Scope drift.</strong>{' '}
                      Requirements changed between first call, internal handoff, and delivery.
                    </li>
                    <li>
                      <strong className="font-semibold text-zinc-900">Poor scalability.</strong> The
                      workflow was manageable at low volume and unstable at higher volume.
                    </li>
                  </ul>
                  <p>This worked at 5 design partners. It broke at 30.</p>
                  <div className="print-avoid-break mt-4 rounded border border-zinc-300 bg-white p-3">
                    <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                      Prior workflow
                    </p>
                    <MermaidBlock definition={MERMAID_OLD} />
                  </div>
                </div>
              </section>

              <section id="product-decision" className="scroll-mt-6 border-b border-zinc-200 py-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Product decision
                </h2>
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p>The wrong response would have been to build a giant platform.</p>
                  <p>The right response was to tighten the front door.</p>
                  <p>
                    I decided to build a structured intake and scoping flow that would capture the
                    key request parameters up front, generate a standardized internal spec, and
                    reduce the need for me to translate everything manually in live conversations.
                  </p>
                  <p className="font-medium text-zinc-900">The goal was simple:</p>
                  <p className="border-l-2 border-slate-400 pl-3 text-zinc-900">
                    Get the data team a complete, reviewable, locked spec without needing a verbal
                    handoff from me.
                  </p>
                </div>
              </section>

              <section id="what-i-built" className="scroll-mt-6 border-b border-zinc-200 py-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  What I built
                </h2>
                <div className="space-y-4 text-[13px] leading-relaxed">
                  <p>The product had three core parts.</p>

                  <div>
                    <h3 className="mb-1.5 font-semibold text-zinc-900">1. Structured request intake</h3>
                    <p className="mb-2">
                      A guided request flow that forced the right information to be captured before
                      the request moved forward.
                    </p>
                    <p className="mb-1 text-zinc-700">The form captured:</p>
                    <ul className="list-disc space-y-0.5 pl-5">
                      <li>
                        <strong className="font-medium text-zinc-900">Data modality.</strong> Imaging
                        first, with support for some tabular and multimodal requests.
                      </li>
                      <li>
                        <strong className="font-medium text-zinc-900">Clinical domain.</strong> Target
                        conditions, specialties, pathologies.
                      </li>
                      <li>
                        <strong className="font-medium text-zinc-900">Volume and distribution.</strong>{' '}
                        Count, class balance, cohort splits, demographic constraints.
                      </li>
                      <li>
                        <strong className="font-medium text-zinc-900">Annotations.</strong> Label
                        types, schema, granularity, output expectations.
                      </li>
                      <li>
                        <strong className="font-medium text-zinc-900">Compliance context.</strong>{' '}
                        HIPAA, GDPR, FDA pathway, institutional requirements.
                      </li>
                      <li>
                        <strong className="font-medium text-zinc-900">Timeline and output.</strong>{' '}
                        Delivery deadline, format, integration needs.
                      </li>
                    </ul>
                    <p className="mt-2">This replaced scattered call notes with structured input.</p>
                  </div>

                  <div>
                    <h3 className="mb-1.5 font-semibold text-zinc-900">2. Standardized dataset spec generation</h3>
                    <p>
                      Once the intake was submitted, the system generated a draft internal dataset
                      spec using a consistent schema.
                    </p>
                    <p>
                      That spec translated the request into a form the data team could review quickly
                      and work from.
                    </p>
                    <p>The point was not to eliminate human judgment. The point was to remove ambiguity.</p>
                  </div>

                  <div>
                    <h3 className="mb-1.5 font-semibold text-zinc-900">3. Internal review and spec lock</h3>
                    <p>
                      An internal reviewer could inspect, edit, approve, and lock the request before
                      it reached production.
                    </p>
                    <p>Once approved, the locked spec became the source of truth for delivery.</p>
                    <p>
                      That meant the team was no longer working from memory, scattered notes, or
                      verbal summaries.
                    </p>
                  </div>

                  <div className="print-avoid-break rounded border border-zinc-300 bg-white p-3">
                    <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500">
                      New workflow
                    </p>
                    <MermaidBlock definition={MERMAID_NEW} />
                  </div>
                </div>
              </section>

              <section
                id="functional-requirements"
                className="scroll-mt-6 border-b border-zinc-200 py-5"
              >
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Functional requirements
                </h2>
                <p className="mb-3 text-[13px]">The product requirements were intentionally narrow.</p>
                <div className="overflow-x-auto rounded border border-zinc-300">
                  <table className="w-full border-collapse text-left text-[12px]">
                    <thead>
                      <tr className="border-b border-zinc-300 bg-zinc-100">
                        <th className="w-16 px-2 py-1.5 font-semibold text-zinc-800">ID</th>
                        <th className="px-2 py-1.5 font-semibold text-zinc-800">Requirement</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FR_ROWS.map(([id, req]) => (
                        <tr key={id} className="border-b border-zinc-200 last:border-0">
                          <td className="align-top px-2 py-1.5 font-mono text-[11px] text-zinc-600">
                            {id}
                          </td>
                          <td className="px-2 py-1.5 text-zinc-800">{req}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section id="what-i-did-not-build" className="scroll-mt-6 border-b border-zinc-200 py-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  What I did not build
                </h2>
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p>I kept the scope tight on purpose.</p>
                  <ul className="list-disc space-y-1.5 pl-5">
                    <li>
                      I did not build a self serve dataset builder. Customers still needed guidance.
                    </li>
                    <li>I did not build automated pricing. Request types varied too much.</li>
                    <li>
                      I did not build a marketplace or catalog. Too early, not enough standardization
                      yet.
                    </li>
                    <li>I did not build a public API. The bottleneck was intake quality, not transport.</li>
                    <li>
                      I did not build a customer dashboard. It was not the highest value problem to
                      solve first.
                    </li>
                  </ul>
                  <p>
                    This was not about building more. It was about removing the exact point of
                    friction that kept repeating.
                  </p>
                </div>
              </section>

              <section id="launch" className="scroll-mt-6 border-b border-zinc-200 py-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Launch
                </h2>
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p>
                    I rolled this out as an internal workflow first, not as a polished external
                    product.
                  </p>
                  <p>That was deliberate.</p>
                  <p>
                    The first goal was not to impress customers with a UI. The first goal was to
                    improve scoping quality and make the internal handoff cleaner.
                  </p>
                  <p>The rollout happened in three steps.</p>
                  <div className="space-y-2">
                    <p>
                      <strong className="font-semibold text-zinc-900">Step 1.</strong> Use the intake
                      structure on new high value requests and pilots.
                    </p>
                    <p>
                      <strong className="font-semibold text-zinc-900">Step 2.</strong> Refine fields
                      based on what the data team still had to ask after first review.
                    </p>
                    <p>
                      <strong className="font-semibold text-zinc-900">Step 3.</strong> Standardize the
                      internal spec format so the team could rely on it across requests.
                    </p>
                  </div>
                  <p>
                    This gave us a lower risk launch path. We could improve the workflow while still
                    serving live customers.
                  </p>
                </div>
              </section>

              <section
                id="what-changed-after-rollout"
                className="scroll-mt-6 border-b border-zinc-200 py-5"
              >
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  What changed after rollout
                </h2>
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p>A few things improved quickly.</p>
                  <ul className="list-disc space-y-1 pl-5">
                    <li>Scoping time dropped from weeks to days in many cases.</li>
                    <li>
                      Clarification loops fell because the first version of the spec was stronger.
                    </li>
                    <li>The data team started working from locked specs instead of verbal summaries.</li>
                    <li>
                      Founder dependency dropped. I was no longer required in every scoping handoff.
                    </li>
                    <li>
                      Pilots stayed closer to their original scope because requests were clearer
                      earlier.
                    </li>
                    <li>
                      Enterprise calls got easier because we could reflect the ask back in a cleaner,
                      more concrete way.
                    </li>
                  </ul>
                  <p>
                    These were directional outcomes from real usage, not a controlled experiment.
                  </p>
                </div>
              </section>

              <section id="what-stayed-hard" className="scroll-mt-6 border-b border-zinc-200 py-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  What stayed hard
                </h2>
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p>
                    The structured flow fixed a real bottleneck, but it did not solve everything.
                  </p>
                  <ul className="list-disc space-y-1 pl-5">
                    <li>Some complex multimodal requests still needed live discussion.</li>
                    <li>
                      Some clinical and regulatory buyers still preferred to talk through the
                      request before filling anything out.
                    </li>
                    <li>Pricing remained manual because request variability was high.</li>
                    <li>Spec changes after lock still required manual intervention.</li>
                  </ul>
                  <p>
                    That was fine. The point was never to automate all complexity. The point was to
                    remove unnecessary ambiguity.
                  </p>
                </div>
              </section>

              <section id="why-this-mattered" className="scroll-mt-6 border-b border-zinc-200 py-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Why this mattered
                </h2>
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p>This product mattered because it changed the quality of the system around the product.</p>
                  <p>
                    Without a clean scoping layer, the company looked less reliable than it really
                    was. Strong data could still lose momentum if the request process felt messy.
                  </p>
                  <p>
                    By putting structure at the front of the workflow, we made the entire sales to
                    delivery motion cleaner.
                  </p>
                  <p>
                    Deals moved faster. Internal work got easier. Handoffs improved. The product
                    became easier to trust.
                  </p>
                </div>
              </section>

              <section id="closing" className="scroll-mt-6 py-5">
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Closing
                </h2>
                <div className="space-y-2.5 text-[13px] leading-relaxed">
                  <p>The main issue was not demand. It was translation.</p>
                  <p>
                    Too much of the process depended on calls, notes, and founder memory. Once
                    intake became structured, the workflow got faster, cleaner, and easier to hand
                    off.
                  </p>
                  <p>
                    That was the highest value product fix available at the time, and it came
                    directly from being close to customers, close to delivery, and deep in the mess.
                  </p>
                </div>
              </section>
            </article>
          </main>
        </div>

        {/* Mobile TOC: compact horizontal skip or bottom - user asked left sidebar; on small screens show minimal nav */}
        <nav
          className="print-hidden mt-6 border-t border-zinc-200 pt-4 lg:hidden"
          aria-label="Table of contents"
        >
          <p className="mb-2 text-xs font-medium text-zinc-500">Jump to section</p>
          <select
            className="w-full rounded border border-zinc-300 bg-white px-2 py-1.5 text-xs text-zinc-800"
            value={activeId}
            onChange={(e) => {
              const id = e.target.value
              document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            {SECTIONS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </nav>
      </div>
    </div>
  )
}
