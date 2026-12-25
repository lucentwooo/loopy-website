import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BookCall } from './BookCall';
import { Eyes, Logo } from './Logo';
import hero from './images/hero.png';
import steps from './images/steps.png';
import styles from './Home.module.css';

const COMPARISON = [
  { most: 'Start from a prompt', loopy: 'Start from customers' },
  { most: 'Come with no reason', loopy: 'Come with proof' },
  { most: 'Look like AI', loopy: 'Get fixed by a person' },
];

/** All three pictures are thirds of one image, so the line runs on across them. */
const STEPS = [
  { title: 'We research', text: 'Reviews, comments, forums and winning ads.', alt: 'A scrambled blue line', offset: '0%' },
  { title: 'You pick', text: 'Nothing gets made until you say yes.', alt: 'The line sorting itself into loops', offset: '-100%' },
  { title: 'We make the ads', text: 'You get them finished and ready to run.', alt: 'One clean loop', offset: '-200%' },
];

const QUESTIONS: { id: string; q: ReactNode; a: string }[] = [
  { id: 'checks', q: 'Who checks the ads?', a: 'A person checks every ad before you see it.' },
  {
    id: 'in-house',
    q: (
      <>
        Can’t we do this <span className={styles.nowrap}>in-house?</span>
      </>
    ),
    a: 'You can, but you’d need people for the research and people for the AI.',
  },
  { id: 'more', q: 'What if I need more?', a: 'AI lets us make more without dropping the quality.' },
  { id: 'all-work', q: 'Will they all work?', a: 'No, and be careful with anyone who says theirs will.' },
];

export function Home() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.home}>
          <Logo className={styles.headerLogo} />
        </Link>
        <BookCall placement="header" className={styles.outlineButton} />
      </header>

      <main>
        <section className={styles.hero}>
          <h1>More ads worth testing</h1>
          <p className={styles.lead}>
            Loopy is a creative agency for <span className={styles.nowrap}>7 to 9 figure brands.</span> We turn what
            real customers say into AI ads.
          </p>
          <BookCall placement="hero" className={styles.button} />
        </section>
        <div className={styles.art}>
          <div className={styles.artFade}>
            <Image
              src={hero}
              width={2880}
              height={760}
              alt="A scrambled blue line that straightens out into two clean loops"
              sizes="(max-width: 700px) 126vw, 100vw"
              loading="eager"
              fetchPriority="high"
            />
          </div>
          <span className={styles.ball} style={{ left: '62.85%' }} />
          <span className={styles.ball} style={{ left: '80.1%' }} />
        </div>

        <section className={styles.section}>
          <h2>
            The way <span className={styles.nowrap}>9 figure</span> brands make AI ads
          </h2>
          <p className={styles.sub}>Built from hundreds of conversations with DTC brands.</p>
          <div className={styles.table} role="table" aria-label="Most AI ads compared with Loopy">
            <div className={styles.tableHead} role="row">
              <p role="columnheader">Most AI ads</p>
              <div role="columnheader">
                <Logo className={styles.tableLogo} />
              </div>
            </div>
            {COMPARISON.map((row) => (
              <div key={row.most} className={styles.tableRow} role="row">
                <p role="cell">{row.most}</p>
                <p role="cell">{row.loopy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`${styles.section} ${styles.how}`}>
          <h2>How it works</h2>
          <div className={styles.steps}>
            {STEPS.map((step) => (
              <div key={step.title}>
                <div className={styles.stepArt}>
                  <Image
                    src={steps}
                    width={2880}
                    height={760}
                    alt={step.alt}
                    sizes="(max-width: 700px) 300vw, 100vw"
                    style={{ marginLeft: step.offset }}
                  />
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
          <BookCall placement="how_it_works" className={styles.button} />
        </section>

        <section className={styles.section}>
          <h2>What to ask any AI ads agency</h2>
          <div className={styles.questions}>
            {QUESTIONS.map((item, i) => (
              <details key={item.id} open={i === 0}>
                <summary>
                  <span>{item.q}</span>
                  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                    <path d="M11 3v16M3 11h16" />
                  </svg>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.final}>
          <h2>What are you testing right now?</h2>
          <p className={styles.finalText}>Show me what you’re running and I’ll tell you what I’d test next.</p>
          <BookCall placement="final" className={styles.whiteButton} />
          <p className={styles.finalNote}>For brands spending $50k+ a month on ads</p>
          <div className={styles.peek}>
            <Eyes />
          </div>
        </section>
      </main>
    </div>
  );
}
