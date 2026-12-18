import { useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router';
import { ArrowRight, Award, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ChapterBridge } from '../components/ChapterBridge';
import { CupIllustration } from '../components/CupIllustration';
import type { AppOutletContext } from '../components/Layout';
import { PageHeader } from '../components/PageHeader';
import { COFFEE_DRINKS } from '../data/coffeeData';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { mapDrinkToLabState } from '../utils/pairingEngine';

type MoodChoice = 'hot' | 'iced' | 'dessert';
type TextureChoice = 'pure' | 'creamy' | 'spiced' | 'bold';
type EnergyChoice = 'gentle' | 'balanced' | 'maximum';

interface Answers {
  mood?: MoodChoice;
  texture?: TextureChoice;
  energy?: EnergyChoice;
}

function recommendDrinks(answers: Answers) {
  const scored = COFFEE_DRINKS.map((drink) => {
    let score = 50;

    if (answers.mood === 'hot') {
      if (drink.category !== 'Cold & Iced') score += 20;
    } else if (answers.mood === 'iced') {
      if (drink.category === 'Cold & Iced' && drink.id !== 'affogato') score += 32;
    } else if (answers.mood === 'dessert') {
      if (drink.id === 'affogato' || drink.id === 'mocha' || drink.id === 'latte') score += 34;
    }

    if (answers.texture === 'pure') {
      if (drink.category === 'Filter & Slow' || drink.id === 'long-black' || drink.id === 'espresso-tonic') {
        score += 24;
      }
      if (drink.tasting.Creaminess < 45) score += 10;
    } else if (answers.texture === 'creamy') {
      if (drink.category === 'Milk & Espresso' || drink.id === 'affogato') score += 26;
      if (drink.tasting.Creaminess > 70) score += 10;
    } else if (answers.texture === 'spiced') {
      if (drink.id === 'turkish' || drink.id === 'mocha' || drink.id === 'espresso-tonic' || drink.id === 'french-press') {
        score += 28;
      }
    } else if (answers.texture === 'bold') {
      if (drink.category === 'Espresso' || drink.id === 'cold-brew' || drink.id === 'turkish') {
        score += 28;
      }
    }

    if (answers.energy === 'gentle') {
      if (drink.intensity <= 2) score += 20;
      else if (drink.intensity === 3) score += 8;
    } else if (answers.energy === 'balanced') {
      if (drink.intensity === 3 || drink.intensity === 4) score += 18;
    } else if (answers.energy === 'maximum') {
      if (drink.intensity === 5) score += 24;
      if (drink.bean === 'Robusta' || drink.id === 'doppio' || drink.id === 'cold-brew') score += 10;
    }

    return { drink, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3);
}

const QUESTIONS: Array<{
  key: keyof Answers;
  step: string;
  title: string;
  options: Array<{ value: string; label: string; desc: string }>;
}> = [
  {
    key: 'mood',
    step: 'Question 01',
    title: 'How would you like to enjoy your cup?',
    options: [
      { value: 'hot', label: 'Warm & Comforting', desc: 'Classic heated porcelain, aromatic steam' },
      { value: 'iced', label: 'Chilled & Sparkling', desc: 'Crisp ice, refreshing golden-hour lift' },
      { value: 'dessert', label: 'Indulgent Dessert', desc: 'Velvety chocolate, cream, or gelato' },
    ],
  },
  {
    key: 'texture',
    step: 'Question 02',
    title: 'Which flavor character calls to you?',
    options: [
      { value: 'pure', label: 'Pure & Floral', desc: 'Crystal clarity, fruit & citrus aromatics' },
      { value: 'creamy', label: 'Silky & Milky', desc: 'Glossy microfoam & gentle sweetness' },
      { value: 'spiced', label: 'Spiced & Aromatic', desc: 'Cardamom, cacao, citrus peel & warmth' },
      { value: 'bold', label: 'Rich & Bold', desc: 'Deep crema, espresso punch & structure' },
    ],
  },
  {
    key: 'energy',
    step: 'Question 03',
    title: 'What intensity fits this moment?',
    options: [
      { value: 'gentle', label: 'Gentle & Slow', desc: 'Lighter cup for reading or afternoon' },
      { value: 'balanced', label: 'Balanced Focus', desc: 'Classic daily ritual with poised body' },
      { value: 'maximum', label: 'Maximum Lift', desc: 'High caffeine & full espresso depth' },
    ],
  },
];

export function DiscoverPage() {
  useDocumentTitle('Coffee Concierge');
  const navigate = useNavigate();
  const { setLab, notify } = useOutletContext<AppOutletContext>();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});

  const complete = step >= QUESTIONS.length;
  const recommendations = complete ? recommendDrinks(answers) : [];
  const topPick = recommendations[0]?.drink;

  const choose = (key: keyof Answers, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    window.setTimeout(() => setStep((prev) => prev + 1), 180);
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  return (
    <>
      <PageHeader
        sectionNum="05 — Personal Recommendation"
        title="The Coffee"
        accent="Concierge"
        description="Answer three quiet questions about temperature, flavor texture, and intensity—and we will prescribe your ideal bean, drink, and pairing."
        breadcrumb="Concierge Quiz"
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto w-[min(100%-32px,920px)] sm:w-[min(100%-48px,920px)]">
          {/* Minimal gold progress indicator */}
          <div className="mb-8 flex items-center gap-3">
            {QUESTIONS.map((q, idx) => (
              <div key={q.key} className="h-[3px] flex-1 overflow-hidden rounded-full bg-champagne">
                <div
                  className="gold-gradient h-full transition-all duration-500"
                  style={{ width: step > idx ? '100%' : step === idx ? '45%' : '0%' }}
                />
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {!complete ? (
              <motion.div
                key={QUESTIONS[step].key}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="soft-card-shadow corner-frame rounded-[24px] border gold-border-strong bg-white p-7 sm:p-12"
              >
                <span className="eyebrow-rule mb-3 inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.22em] text-gold-deep">
                  {QUESTIONS[step].step} of 03
                </span>
                <h2 className="mb-8 font-serif text-[clamp(2rem,3.6vw,2.9rem)] font-normal leading-tight text-ink">
                  {QUESTIONS[step].title}
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">
                  {QUESTIONS[step].options.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => choose(QUESTIONS[step].key, opt.value)}
                      className="group flex flex-col gap-1.5 rounded-[16px] border gold-border bg-pearl p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-gold-pale"
                    >
                      <span className="font-serif text-[1.5rem] font-medium text-ink group-hover:text-gold-deep">
                        {opt.label}
                      </span>
                      <span className="text-[0.84rem] text-ink-muted">{opt.desc}</span>
                    </button>
                  ))}
                </div>

                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                    className="mt-7 text-[0.78rem] font-medium uppercase tracking-[0.12em] text-gold-deep underline underline-offset-4 hover:text-ink"
                  >
                    ← Back
                  </button>
                )}
              </motion.div>
            ) : (
              topPick && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 18, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.45 }}
                  className="flex flex-col gap-8"
                >
                  <div className="soft-card-shadow corner-frame grid items-center gap-8 rounded-[24px] border gold-border-strong bg-white p-7 sm:p-10 md:grid-cols-[0.78fr_1.22fr]">
                    <div className="cup-stage grid h-[240px] place-items-center rounded-[18px] border gold-border">
                      <CupIllustration
                        layers={topPick.layers}
                        cupShape={topPick.cupShape}
                        garnish={topPick.garnish}
                        size="large"
                        label={`${topPick.name} prescribed cup`}
                      />
                    </div>

                    <div className="flex flex-col gap-4">
                      <span className="inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                        <Award className="h-3.5 w-3.5" /> Your Curated Match
                      </span>
                      <h2 className="font-serif text-[clamp(2.4rem,4vw,3.3rem)] font-medium leading-[1.06] text-ink">
                        {topPick.name}
                      </h2>
                      <p className="text-[0.94rem] leading-[1.68] text-ink-secondary">
                        {topPick.summary}
                      </p>

                      <div className="border-l-2 border-gold bg-pearl px-4 py-3 text-[0.84rem] text-ink-secondary">
                        <strong className="text-ink">Recommended Pairing:</strong>{' '}
                        {topPick.combinations[0]}
                      </div>

                      <div className="flex flex-wrap gap-2.5 pt-2">
                        <Link
                          to={`/atlas/${topPick.id}`}
                          className="gold-gradient gold-shadow inline-flex items-center gap-2 rounded-full px-6 py-3 text-[0.76rem] font-medium uppercase tracking-[0.07em] text-white"
                        >
                          Open Full Recipe <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setLab(mapDrinkToLabState(topPick));
                            notify(`Loaded ${topPick.name} into Pairing Lab`);
                            navigate('/pairings#labSection');
                          }}
                          className="rounded-full border gold-border-strong bg-white px-5 py-3 text-[0.76rem] font-medium uppercase tracking-[0.07em] text-ink hover:border-gold hover:text-gold-deep"
                        >
                          Open in Pairing Lab
                        </button>
                        <button
                          type="button"
                          onClick={reset}
                          className="inline-flex items-center gap-1.5 rounded-full border gold-border bg-pearl px-4 py-3 text-[0.74rem] font-medium text-ink-muted hover:border-gold hover:text-ink"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Retake
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Runner-up suggestions */}
                  <div>
                    <h3 className="mb-4 font-serif text-[1.7rem] text-ink">
                      Two More <em className="italic text-gold-deep">Harmonious Matches</em>
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {recommendations.slice(1).map(({ drink }) => (
                        <Link
                          key={drink.id}
                          to={`/atlas/${drink.id}`}
                          className="group flex items-center gap-4 rounded-[18px] border gold-border bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-gold"
                        >
                          <div className="flex h-[80px] w-[80px] shrink-0 items-center justify-center overflow-hidden">
                            <div className="origin-center scale-[0.55]">
                              <CupIllustration
                                layers={drink.layers}
                                cupShape={drink.cupShape}
                                garnish={drink.garnish}
                                label={`${drink.name} match`}
                              />
                            </div>
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-[0.64rem] uppercase tracking-[0.14em] text-gold-deep">
                              {drink.bean} · {drink.roast}
                            </span>
                            <div className="truncate font-serif text-[1.45rem] font-medium text-ink group-hover:text-gold-deep">
                              {drink.name}
                            </div>
                            <span className="text-[0.75rem] text-ink-muted">View recipe →</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>
      </section>

      <ChapterBridge
        prev={{ to: '/guide', label: 'Previous Chapter', title: '04 · Brew Guide & Timer' }}
        next={{ to: '/atlas', label: 'Browse All', title: '02 · Complete Coffee Atlas' }}
      />
    </>
  );
}
