import { Funnel_Display, Funnel_Sans } from 'next/font/google';
import { Home } from '@/components/Home/Home';

const display = Funnel_Display({ subsets: ['latin'], variable: '--font-funnel-display' });
const text = Funnel_Sans({ subsets: ['latin'], variable: '--font-funnel-sans' });

export default function HomePage() {
  return (
    <div className={`${display.variable} ${text.variable}`}>
      <Home />
    </div>
  );
}
