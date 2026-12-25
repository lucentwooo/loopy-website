'use client';

import { track, type CtaPlacement } from '@/lib/analytics';
import { CAL_URL } from '@/lib/site';

export function BookCall({ placement, className }: { placement: CtaPlacement; className: string }) {
  return (
    <a href={CAL_URL} className={className} onClick={() => track('book_call_click', { placement })}>
      Talk to the founder
    </a>
  );
}
