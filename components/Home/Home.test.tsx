import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import posthog from 'posthog-js';
import { CAL_URL } from '@/lib/site';
import { Home } from './Home';

vi.mock('posthog-js', () => ({ default: { capture: vi.fn() } }));

it('sends every button to the booking link and records which one was clicked', async () => {
  render(<Home />);
  const buttons = screen.getAllByRole('link', { name: 'Talk to the founder' });
  expect(buttons).toHaveLength(4);

  for (const button of buttons) {
    expect(button).toHaveAttribute('href', CAL_URL);
    button.addEventListener('click', (e) => e.preventDefault());
    await userEvent.click(button);
  }
  expect(vi.mocked(posthog.capture).mock.calls).toEqual(
    ['header', 'hero', 'how_it_works', 'final'].map((placement) => ['book_call_click', { placement }]),
  );
});

it('has one h1 and never skips a heading level', () => {
  render(<Home />);
  const levels = screen.getAllByRole('heading').map((h) => Number(h.tagName[1]));
  expect(levels).toEqual([1, 2, 2, 3, 3, 3, 2, 2]);
});
