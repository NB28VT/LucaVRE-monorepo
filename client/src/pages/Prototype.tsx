import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import './Prototype.css';

type PrototypePage = 'start' | 'sessions' | 'new' | 'current' | 'loading' | 'recommendations';

type LocationOption = 'global' | 'high_speed' | 'mid_speed' | 'low_speed';
type PhaseOption = 'entry' | 'mid_corner' | 'exit';
type SymptomOption = 'oversteer' | 'understeer';

type HandlingDeficit = {
  id: string;
  location: LocationOption;
  phase: PhaseOption | null;
  symptom: SymptomOption;
};

type Session = {
  id: string;
  carId: string;
  carName: string;
  trackId: string;
  trackName: string;
  dateLabel: string;
  deficits: HandlingDeficit[];
};

type SelectOption = {
  id: string;
  name: string;
};

const CARS: SelectOption[] = [
  { id: 'ferrari_296_lmgt3', name: 'Ferrari 296 LMGT3' },
  { id: 'porsche_911_lmgt3_r_992', name: 'Porsche 911 LMGT3 R (992)' },
  { id: 'bmw_m4_lmgt3', name: 'BMW M4 LMGT3' },
  { id: 'mclaren_720s_lmgt3_evo', name: 'McLaren 720S LMGT3 Evo' },
  { id: 'mercedes_amg_lmgt3', name: 'Mercedes-AMG GT3 Evo (LMGT3)' },
];

const TRACKS: SelectOption[] = [
  { id: 'imola_grand_prix', name: 'Imola - Grand Prix' },
  { id: 'spa_francorchamps_gp', name: 'Spa-Francorchamps - Grand Prix' },
  { id: 'monza_grand_prix', name: 'Monza - Grand Prix' },
  { id: 'bahrain_grand_prix', name: 'Bahrain - Grand Prix Circuit' },
  { id: 'barcelona_catalunya_gp', name: 'Barcelona-Catalunya - Grand Prix' },
];

const LOCATION_OPTIONS: { value: LocationOption; label: string }[] = [
  { value: 'global', label: 'Everywhere' },
  { value: 'high_speed', label: 'High Speed Corners' },
  { value: 'mid_speed', label: 'Medium Speed Corners' },
  { value: 'low_speed', label: 'Low Speed Corners' },
];

const PHASE_OPTIONS: { value: PhaseOption; label: string }[] = [
  { value: 'entry', label: 'Entry' },
  { value: 'mid_corner', label: 'Mid Corner' },
  { value: 'exit', label: 'Exit' },
];

const SYMPTOM_OPTIONS: { value: SymptomOption; label: string }[] = [
  { value: 'oversteer', label: 'Oversteer' },
  { value: 'understeer', label: 'Understeer' },
];

const LOCATION_LABELS: Record<LocationOption, string> = {
  global: 'Everywhere',
  high_speed: 'High Speed Corners',
  mid_speed: 'Medium Speed Corners',
  low_speed: 'Low Speed Corners',
};

const PHASE_LABELS: Record<PhaseOption, string> = {
  entry: 'Entry',
  mid_corner: 'Mid Corner',
  exit: 'Exit',
};

const SYMPTOM_LABELS: Record<SymptomOption, string> = {
  oversteer: 'Oversteer',
  understeer: 'Understeer',
};

const MAX_DEFICITS = 5;

const MOCK_RECOMMENDATIONS = [
  { id: 'brake-bias', label: 'Brake Bias', value: '+0.2' },
  { id: 'ride-height', label: 'Ride Height', value: '+1mm' },
  { id: 'front-arb', label: 'Front ARB', value: '-1' },
];

const INITIAL_SESSIONS: Session[] = [
  {
    id: 'session-ferrari-imola',
    carId: 'ferrari_296_lmgt3',
    carName: 'Ferrari 296 LMGT3',
    trackId: 'imola_grand_prix',
    trackName: 'Imola - Grand Prix',
    dateLabel: 'May 12',
    deficits: [
      {
        id: 'deficit-1',
        location: 'high_speed',
        phase: 'mid_corner',
        symptom: 'understeer',
      },
      {
        id: 'deficit-2',
        location: 'low_speed',
        phase: 'exit',
        symptom: 'oversteer',
      },
    ],
  },
  {
    id: 'session-porsche-spa',
    carId: 'porsche_911_lmgt3_r_992',
    carName: 'Porsche 911 LMGT3 R (992)',
    trackId: 'spa_francorchamps_gp',
    trackName: 'Spa-Francorchamps - Grand Prix',
    dateLabel: 'January 17',
    deficits: [],
  },
];

const PAGE_TITLES: Record<Exclude<PrototypePage, 'start'>, string> = {
  sessions: 'My Sessions',
  new: 'New Session',
  current: 'Current Session',
  loading: 'Current Session',
  recommendations: 'Setup Recommendations',
};

function formatDateLabel(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
}

function isDuplicateDeficit(
  deficits: HandlingDeficit[],
  location: LocationOption,
  phase: PhaseOption | null,
  excludingId: string | null,
): boolean {
  return deficits.some(
    (deficit) =>
      deficit.id !== excludingId && deficit.location === location && deficit.phase === phase,
  );
}

function LucaMark({ size }: { size: 'sm' | 'lg' }) {
  const dimension = size === 'lg' ? 'h-40 w-40 text-7xl sm:h-52 sm:w-52' : 'h-11 w-11 text-lg';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border-2 border-accent bg-surface font-display font-bold tracking-wide text-ink ${dimension}`}
      aria-hidden="true"
    >
      L
    </span>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled = false,
  type = 'button',
}: {
  children: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="min-h-11 w-full rounded-md border border-accent bg-accent px-5 py-3.5 text-base font-bold text-accent-ink transition-colors hover:border-accent-hover hover:bg-accent-hover disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
    >
      {children}
    </button>
  );
}

function FieldSelect({
  id,
  label,
  value,
  onChange,
  placeholder,
  options,
  disabled = false,
  error,
  labelClassName = 'mb-1.5 block text-sm font-bold tracking-[0.08em] text-accent uppercase',
  cardClassName = 'rounded-md border border-hairline bg-surface p-5',
  emptyClassName = 'text-ink',
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: { value: string; label: string }[];
  disabled?: boolean;
  error?: string | null;
  labelClassName?: string;
  cardClassName?: string;
  emptyClassName?: string;
}) {
  return (
    <div className={cardClassName}>
      <label htmlFor={id} className={labelClassName}>
        {label}
      </label>
      <select
        id={id}
        className={`proto-select min-h-11 w-full cursor-pointer rounded-md border border-hairline bg-surface-raised py-2.5 pr-9 pl-3.5 text-lg font-semibold transition-colors hover:border-accent focus-visible:border-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
          value ? 'text-ink' : emptyClassName
        }`}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <p className="mt-1.5 text-sm font-semibold text-danger">{error}</p> : null}
    </div>
  );
}

function Prototype() {
  const [page, setPage] = useState<PrototypePage>('start');
  const [menuOpen, setMenuOpen] = useState(false);
  const [sessions, setSessions] = useState<Session[]>(INITIAL_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string>(INITIAL_SESSIONS[0].id);
  const [draftCarId, setDraftCarId] = useState('');
  const [draftTrackId, setDraftTrackId] = useState('');
  const [carError, setCarError] = useState<string | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingDeficitId, setEditingDeficitId] = useState<string | null>(null);
  const [draftLocation, setDraftLocation] = useState<LocationOption | ''>('');
  const [draftPhase, setDraftPhase] = useState<PhaseOption | ''>('');
  const [draftSymptom, setDraftSymptom] = useState<SymptomOption | ''>('');
  const [deficitError, setDeficitError] = useState<string | null>(null);
  const [requireDeficitOpen, setRequireDeficitOpen] = useState(false);
  const [deletingDeficitId, setDeletingDeficitId] = useState<string | null>(null);
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);
  const nextIdRef = useRef(3);
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement | null>(null);

  const activeSession = sessions.find((session) => session.id === activeSessionId) ?? sessions[0];
  const activeDeficits = activeSession?.deficits ?? [];

  useEffect(() => {
    if (page !== 'loading') {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setPage('recommendations');
    }, 1400);

    return () => window.clearTimeout(timeoutId);
  }, [page]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent): void {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [menuOpen]);

  function goTo(nextPage: PrototypePage): void {
    setMenuOpen(false);
    setIsAddOpen(false);
    setRequireDeficitOpen(false);
    setDeletingDeficitId(null);
    setConfirmingSignOut(false);
    setPage(nextPage);
  }

  function handleSignOut(): void {
    setMenuOpen(false);
    setIsAddOpen(false);
    setRequireDeficitOpen(false);
    setDeletingDeficitId(null);
    setConfirmingSignOut(false);
    setDraftCarId('');
    setDraftTrackId('');
    setCarError(null);
    setTrackError(null);
    setPage('start');
  }

  function handleOpenSession(sessionId: string): void {
    setActiveSessionId(sessionId);
    goTo('current');
  }

  function handleBack(): void {
    if (page === 'recommendations' || page === 'loading') {
      goTo('current');
      return;
    }

    goTo('sessions');
  }

  const sessionStatus =
    page === 'current'
      ? 'Current Session'
      : page === 'loading'
        ? 'Diagnosing'
        : page === 'recommendations'
          ? 'Current Session'
          : null;

  function handleCreateSession(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setCarError(draftCarId ? null : 'Please select a car.');
    setTrackError(draftTrackId ? null : 'Please select a track.');

    if (!draftCarId || !draftTrackId) {
      return;
    }

    const car = CARS.find((item) => item.id === draftCarId);
    const track = TRACKS.find((item) => item.id === draftTrackId);
    if (!car || !track) {
      return;
    }

    const session: Session = {
      id: `session-${nextIdRef.current}`,
      carId: car.id,
      carName: car.name,
      trackId: track.id,
      trackName: track.name,
      dateLabel: formatDateLabel(new Date()),
      deficits: [],
    };
    nextIdRef.current += 1;
    setSessions((current) => [session, ...current]);
    setActiveSessionId(session.id);
    setDraftCarId('');
    setDraftTrackId('');
    goTo('current');
  }

  function openAddDeficit(): void {
    if (activeDeficits.length >= MAX_DEFICITS) {
      return;
    }

    setEditingDeficitId(null);
    setDraftLocation('');
    setDraftPhase('');
    setDraftSymptom('');
    setDeficitError(null);
    setIsAddOpen(true);
  }

  function openEditDeficit(deficit: HandlingDeficit): void {
    setEditingDeficitId(deficit.id);
    setDraftLocation(deficit.location);
    setDraftPhase(deficit.phase ?? '');
    setDraftSymptom(deficit.symptom);
    setDeficitError(null);
    setIsAddOpen(true);
  }

  function saveDeficit(): void {
    if (!draftLocation || !draftSymptom) {
      setDeficitError('Select a location and symptom.');
      return;
    }

    const phaseRequired = draftLocation !== 'global';
    if (phaseRequired && !draftPhase) {
      setDeficitError('Select a corner phase.');
      return;
    }

    const phase = phaseRequired ? (draftPhase as PhaseOption) : null;
    if (isDuplicateDeficit(activeDeficits, draftLocation, phase, editingDeficitId)) {
      setDeficitError('This location and phase combination has already been added.');
      return;
    }

    setSessions((current) =>
      current.map((session) => {
        if (session.id !== activeSessionId) {
          return session;
        }

        if (editingDeficitId) {
          return {
            ...session,
            deficits: session.deficits.map((deficit) =>
              deficit.id === editingDeficitId
                ? {
                    id: deficit.id,
                    location: draftLocation,
                    phase,
                    symptom: draftSymptom,
                  }
                : deficit,
            ),
          };
        }

        return {
          ...session,
          deficits: [
            ...session.deficits,
            {
              id: `deficit-${nextIdRef.current}`,
              location: draftLocation,
              phase,
              symptom: draftSymptom,
            },
          ],
        };
      }),
    );

    if (!editingDeficitId) {
      nextIdRef.current += 1;
    }

    setIsAddOpen(false);
    setDeficitError(null);
  }

  function confirmDeleteDeficit(): void {
    if (!deletingDeficitId) {
      return;
    }

    setSessions((current) =>
      current.map((session) =>
        session.id === activeSessionId
          ? {
              ...session,
              deficits: session.deficits.filter((deficit) => deficit.id !== deletingDeficitId),
            }
          : session,
      ),
    );
    setDeletingDeficitId(null);
  }

  function handleDiagnose(): void {
    if (activeDeficits.length === 0) {
      setRequireDeficitOpen(true);
      return;
    }

    goTo('loading');
  }

  const atDeficitCap = activeDeficits.length >= MAX_DEFICITS;
  const phaseDisabled = draftLocation === 'global';

  return (
    <div className="relative flex min-h-screen flex-col bg-canvas">
        <div
          className={`flex min-h-0 flex-1 flex-col overflow-y-auto bg-canvas py-6 ${
            page === 'start' ? 'px-[10vw]' : 'px-5'
          }`}
        >
        {page === 'start' ? (
          <section className="flex w-full flex-1 flex-col items-center pb-6 text-center" aria-label="Start">
            <div className="flex w-full flex-1 flex-col items-center justify-center gap-12">
              <header className="flex flex-col gap-3">
                <h1 className="m-0 font-display text-9xl font-bold tracking-tight text-ink">Luca</h1>
                <p className="m-0 text-xl text-muted">Virtual Race Engineer</p>
              </header>

              <LucaMark size="lg" />
            </div>

            <button
              type="button"
              className="min-h-16 w-full rounded-full border border-accent bg-accent px-12 py-5 text-2xl font-bold text-accent-ink transition-colors hover:border-accent-hover hover:bg-accent-hover"
              onClick={() => goTo('sessions')}
            >
              Start
            </button>
          </section>
        ) : (
          <section className="flex min-h-0 flex-1 flex-col gap-8" aria-label={PAGE_TITLES[page]}>
            <div
              className={`relative flex flex-col ${
                sessionStatus && activeSession ? '-mx-5 -mt-6 gap-2 border-b border-hairline' : ''
              }`}
            >
            <div
              className={`flex items-center justify-between gap-3 ${
                sessionStatus && activeSession ? 'px-5 pt-4' : ''
              }`}
            >
              {page === 'sessions' ? (
                <span className="inline-block h-11 w-11 shrink-0" aria-hidden="true" />
              ) : (
                <button
                  type="button"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-surface p-0 text-ink transition-colors hover:border-accent hover:bg-surface-raised"
                  aria-label="Back"
                  onClick={handleBack}
                >
                  <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                    <path
                      d="M14.5 6.5 8.5 12l6 5.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              )}

              {sessionStatus ? (
                <h2 className="m-0 flex flex-1 items-center justify-center gap-2 font-display text-[1.6rem] leading-tight font-extrabold tracking-wide text-cyan uppercase">
                  <span className="h-2.5 w-2.5 shrink-0 animate-hub-pulse rounded-full bg-cyan" aria-hidden="true" />
                  {sessionStatus}
                </h2>
              ) : (
                <h2 className="m-0 flex-1 text-center font-display text-3xl leading-tight font-extrabold tracking-tight text-ink">
                  {PAGE_TITLES[page]}
                </h2>
              )}

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-surface p-0 text-ink transition-colors hover:border-accent hover:bg-surface-raised"
                  aria-label="Open menu"
                  aria-expanded={menuOpen}
                  aria-controls={menuId}
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  <span className="flex h-3.5 w-4 flex-col justify-between" aria-hidden="true">
                    <span className="h-0.5 w-full rounded-full bg-current" />
                    <span className="h-0.5 w-full rounded-full bg-current" />
                    <span className="h-0.5 w-full rounded-full bg-current" />
                  </span>
                </button>

                {menuOpen ? (
                  <div
                    id={menuId}
                    className="absolute top-[calc(100%+0.5rem)] right-0 z-20 w-56 overflow-hidden rounded-lg border border-hairline bg-surface-raised shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
                    role="menu"
                    aria-label="Prototype navigation"
                  >
                    {page === 'sessions' ? null : (
                      <button
                        type="button"
                        role="menuitem"
                        className="flex min-h-11 w-full items-center px-4 text-left font-display text-base font-bold text-ink transition-colors hover:bg-surface"
                        onClick={() => goTo('sessions')}
                      >
                        My Sessions
                      </button>
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      className={`flex min-h-11 w-full items-center px-4 text-left text-sm font-bold text-danger transition-colors hover:bg-surface ${
                        page === 'sessions' ? '' : 'border-t border-hairline'
                      }`}
                      onClick={() => {
                        setMenuOpen(false);
                        setConfirmingSignOut(true);
                      }}
                    >
                      Sign Out
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
            {sessionStatus && activeSession ? (
              <>
                <div className="h-px bg-hairline" aria-hidden="true" />
                <div className="flex items-start gap-3 px-5 pb-2">
                  <div className="min-w-0 flex-1">
                    <span className="font-display text-xs font-bold tracking-[0.12em] text-muted uppercase">Car</span>
                    <p className="font-display text-sm leading-tight font-extrabold tracking-tight text-ink wrap-break-word">
                      {activeSession.carName}
                    </p>
                  </div>
                  <div className="w-px self-stretch bg-hairline" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <span className="font-display text-xs font-bold tracking-[0.12em] text-muted uppercase">Track</span>
                    <p className="font-display text-sm leading-tight font-extrabold tracking-tight text-ink wrap-break-word">
                      {activeSession.trackName}
                    </p>
                  </div>
                </div>
              </>
            ) : null}
            </div>

            {page === 'sessions' ? (
              <>
                {sessions.length === 0 ? (
                  <p className="m-0 text-muted">No saved sessions yet.</p>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-3 p-0 pb-24">
                    {sessions.map((session) => (
                      <li key={session.id}>
                        <button
                          type="button"
                          className="flex w-full items-start justify-between gap-3 rounded-md border border-hairline bg-surface p-5 text-left transition-colors hover:border-accent"
                          onClick={() => handleOpenSession(session.id)}
                        >
                          <div className="flex min-w-0 flex-col gap-1">
                            <p className="m-0 text-base font-semibold wrap-break-word text-ink">{session.carName}</p>
                            <p className="m-0 text-base text-muted">{session.trackName}</p>
                          </div>
                          <p className="m-0 shrink-0 text-base text-muted">{session.dateLabel}</p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div
                  className="fixed inset-x-0 bottom-0 z-10 bg-canvas px-5 pt-3"
                  style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
                >
                  <PrimaryButton onClick={() => goTo('new')}>+ New Session</PrimaryButton>
                </div>
              </>
            ) : null}

            {page === 'new' ? (
              <form className="flex flex-col gap-4 pb-24" onSubmit={handleCreateSession}>
                <p className="m-0 text-base text-muted">Select Car and Track</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FieldSelect
                    id="prototype-car"
                    label="Car"
                    value={draftCarId}
                    onChange={(value) => {
                      setDraftCarId(value);
                      setCarError(null);
                    }}
                    placeholder="Select a GT3 car…"
                    options={CARS.map((car) => ({ value: car.id, label: car.name }))}
                    error={carError}
                    labelClassName="mb-1.5 block text-sm font-bold tracking-[0.08em] text-neutral-400 uppercase"
                    cardClassName="rounded-md border border-neutral-700 bg-surface p-6 shadow-sm"
                    emptyClassName="text-neutral-300"
                  />
                  <FieldSelect
                    id="prototype-track"
                    label="Track"
                    value={draftTrackId}
                    onChange={(value) => {
                      setDraftTrackId(value);
                      setTrackError(null);
                    }}
                    placeholder="Select a track…"
                    options={TRACKS.map((track) => ({ value: track.id, label: track.name }))}
                    error={trackError}
                    labelClassName="mb-1.5 block text-sm font-bold tracking-[0.08em] text-neutral-400 uppercase"
                    cardClassName="rounded-md border border-neutral-700 bg-surface p-6 shadow-sm"
                    emptyClassName="text-neutral-300"
                  />
                </div>
                <div
                  className="fixed inset-x-0 bottom-0 z-10 bg-canvas px-5 pt-3"
                  style={{ paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}
                >
                  <PrimaryButton type="submit">Create Session</PrimaryButton>
                </div>
              </form>
            ) : null}

            {page === 'current' && activeSession ? (
              <>
                <div className="flex flex-col gap-3 rounded-md border border-hairline bg-surface p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="m-0 text-2xl font-bold text-ink">Handling Deficits</h3>
                    <span className="rounded-full border border-accent/40 bg-accent/12 px-2.5 py-0.5 font-display text-xs font-bold tracking-wide whitespace-nowrap text-accent">
                      {activeDeficits.length}/{MAX_DEFICITS}
                    </span>
                  </div>

                  {activeDeficits.length === 0 ? (
                    <p className="m-0 py-3 text-[0.9rem] text-muted">No handling deficits added yet.</p>
                  ) : (
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                      {activeDeficits.map((deficit) => {
                        const locationLabel = LOCATION_LABELS[deficit.location];
                        const phaseLabel = deficit.phase ? PHASE_LABELS[deficit.phase] : null;
                        const symptomLabel = SYMPTOM_LABELS[deficit.symptom];

                        return (
                          <li key={deficit.id}>
                            <button
                              type="button"
                              className="flex min-h-11 w-full flex-col items-start gap-1.5 rounded-md border border-hairline bg-surface-raised px-3.5 py-2.5 text-left transition-colors hover:border-accent"
                              onClick={() => openEditDeficit(deficit)}
                            >
                              <span className="text-base font-semibold">
                                <span className="text-muted">Location: </span>
                                <span className="text-accent">{locationLabel}</span>
                              </span>
                              {phaseLabel ? (
                                <span className="text-base font-semibold">
                                  <span className="text-muted">Phase: </span>
                                  <span className="text-cyan">{phaseLabel}</span>
                                </span>
                              ) : null}
                              <span className="text-base font-semibold">
                                <span className="text-muted">Deficit: </span>
                                <span className="font-bold text-ink">{symptomLabel}</span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <button
                    type="button"
                    className="mt-8 min-h-11 w-full rounded-md border border-accent bg-accent/[0.08] px-4.5 py-2.5 text-[0.95rem] font-bold text-accent transition-colors hover:border-accent hover:bg-accent/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={openAddDeficit}
                    disabled={atDeficitCap}
                  >
                    {atDeficitCap ? '5 Max' : 'Add'}
                  </button>
                </div>

                <PrimaryButton onClick={handleDiagnose}>Diagnose</PrimaryButton>
              </>
            ) : null}

            {page === 'loading' && activeSession ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4">
                <span className="h-3 w-3 animate-hub-pulse rounded-full bg-cyan" aria-hidden="true" />
                <p className="m-0 font-display text-xl font-bold tracking-widest text-cyan uppercase">Loading..</p>
              </div>
            ) : null}

            {page === 'recommendations' && activeSession ? (
              <>
                <div className="rounded-md border border-hairline bg-surface p-5">
                  <div className="mb-3 flex items-center justify-between gap-3 border-b border-hairline pb-3">
                    <h3 className="m-0 text-2xl font-bold text-ink">
                      Priority Adjustments
                    </h3>
                    <span className="rounded-full border border-accent/40 bg-accent/12 px-2.5 py-0.5 font-display text-xs font-bold tracking-wide whitespace-nowrap text-accent">
                      {MOCK_RECOMMENDATIONS.length} Items
                    </span>
                  </div>
                  <ul className="m-0 flex list-none flex-col gap-3 p-0">
                    {MOCK_RECOMMENDATIONS.map((recommendation, index) => {
                      const isDecrease = recommendation.value.trim().startsWith('-');
                      return (
                        <li
                          key={recommendation.id}
                          className="flex items-start gap-3.5 rounded-md px-2.5 py-2.5"
                        >
                          <span
                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-accent/40 bg-accent/12 font-display text-sm font-bold text-accent"
                            aria-hidden="true"
                          >
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="flex-1 pt-0.5 text-base leading-snug text-ink">
                            {recommendation.label}{' '}
                            <span className={`font-bold ${isDecrease ? 'text-muted' : 'text-cyan'}`}>
                              {recommendation.value}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <PrimaryButton onClick={() => goTo('sessions')}>Done</PrimaryButton>
              </>
            ) : null}
          </section>
        )}
        </div>

      {isAddOpen ? (
        <div
          className="absolute inset-0 z-[100] flex items-center justify-center bg-[rgba(4,5,8,0.72)] p-5 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => setIsAddOpen(false)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-105 flex-col gap-5 overflow-y-auto rounded-lg border border-hairline bg-surface-raised p-5 shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="prototype-deficit-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-row items-center justify-between gap-2">
              <h3 id="prototype-deficit-title" className="m-0 min-w-0 text-[1.15rem] font-bold text-ink">
                Handling Deficit
              </h3>
              <button
                type="button"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-hairline bg-transparent p-0 text-muted transition-colors hover:border-danger hover:text-danger"
                aria-label="Close"
                onClick={() => setIsAddOpen(false)}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                  <path
                    d="M6 6l12 12M18 6 6 18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {deficitError ? <p className="m-0 text-sm font-semibold text-danger">{deficitError}</p> : null}
              <FieldSelect
                id="prototype-location"
                label="Location"
                value={draftLocation}
                onChange={(value) => {
                  setDraftLocation(value as LocationOption | '');
                  setDeficitError(null);
                  if (value === 'global') {
                    setDraftPhase('');
                  }
                }}
                placeholder="Select a location…"
                options={LOCATION_OPTIONS}
                error={null}
              />
              <FieldSelect
                id="prototype-phase"
                label="Phase"
                value={draftPhase}
                onChange={(value) => {
                  setDraftPhase(value as PhaseOption | '');
                  setDeficitError(null);
                }}
                placeholder="Select a phase…"
                options={PHASE_OPTIONS}
                disabled={phaseDisabled}
                error={null}
              />
              <FieldSelect
                id="prototype-symptom"
                label="Symptom"
                value={draftSymptom}
                onChange={(value) => {
                  setDraftSymptom(value as SymptomOption | '');
                  setDeficitError(null);
                }}
                placeholder="Select a symptom…"
                options={SYMPTOM_OPTIONS}
                error={null}
              />
            </div>

            <button
              type="button"
              className="min-h-11 w-full rounded-md border border-accent bg-accent px-8 py-2.5 text-center font-bold text-accent-ink transition-colors hover:border-accent-hover hover:bg-accent-hover"
              onClick={saveDeficit}
            >
              Save
            </button>
            {editingDeficitId ? (
              <button
                type="button"
                className="min-h-11 w-full rounded-md border border-danger bg-danger px-8 py-2.5 text-center font-bold text-ink transition-colors hover:bg-[#e14454]"
                onClick={() => {
                  setDeletingDeficitId(editingDeficitId);
                  setIsAddOpen(false);
                }}
              >
                Delete
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {requireDeficitOpen ? (
        <div
          className="absolute inset-0 z-[100] flex items-center justify-center bg-[rgba(4,5,8,0.72)] p-5 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => setRequireDeficitOpen(false)}
        >
          <div
            className="flex w-full max-w-105 flex-col gap-5 rounded-lg border border-hairline bg-surface-raised p-5 shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="prototype-required-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="prototype-required-title" className="m-0 text-center text-[1.15rem] font-bold text-ink">
              Add a handling deficit
            </h3>
            <p className="m-0 text-center text-[0.95rem] leading-relaxed text-muted">
              Diagnose needs at least one handling deficit before it can recommend setup changes.
            </p>
            <div className="flex justify-center">
              <button
                type="button"
                className="min-h-11 rounded-md border border-accent bg-accent px-8 py-2.5 font-bold text-accent-ink transition-colors hover:border-accent-hover hover:bg-accent-hover"
                onClick={() => setRequireDeficitOpen(false)}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {confirmingSignOut ? (
        <div
          className="absolute inset-0 z-[100] flex items-center justify-center bg-[rgba(4,5,8,0.72)] p-5 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => setConfirmingSignOut(false)}
        >
          <div
            className="flex w-full max-w-105 flex-col gap-5 rounded-lg border border-hairline bg-surface-raised p-5 shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="prototype-sign-out-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="prototype-sign-out-title" className="m-0 text-center text-[1.15rem] font-bold text-ink">
              Sign out?
            </h3>
            <p className="m-0 text-center text-[0.95rem] leading-relaxed text-muted">
              This returns you to the start screen.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                className="min-h-11 rounded-md border border-hairline bg-transparent px-5 py-2.5 font-bold text-ink transition-colors hover:bg-surface"
                onClick={() => setConfirmingSignOut(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="min-h-11 rounded-md border border-danger bg-danger px-5 py-2.5 font-bold text-ink transition-colors hover:bg-[#e14454]"
                onClick={handleSignOut}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {deletingDeficitId ? (
        <div
          className="absolute inset-0 z-[100] flex items-center justify-center bg-[rgba(4,5,8,0.72)] p-5 backdrop-blur-[2px]"
          role="presentation"
          onClick={() => setDeletingDeficitId(null)}
        >
          <div
            className="flex w-full max-w-105 flex-col gap-5 rounded-lg border border-hairline bg-surface-raised p-5 shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="prototype-delete-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="prototype-delete-title" className="m-0 text-center text-[1.495rem] font-bold text-ink">
              Delete handling deficit?
            </h3>
            <p className="m-0 text-center text-[0.95rem] leading-relaxed text-muted">
              This removes it from the current session.
            </p>
            <div className="flex w-full flex-col gap-3">
              <button
                type="button"
                className="min-h-11 w-full rounded-md border border-hairline bg-transparent px-5 py-2.5 font-bold text-ink transition-colors hover:bg-surface"
                onClick={() => setDeletingDeficitId(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="min-h-11 w-full rounded-md border border-danger bg-danger px-5 py-2.5 font-bold text-ink transition-colors hover:bg-[#e14454]"
                onClick={confirmDeleteDeficit}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default Prototype;
