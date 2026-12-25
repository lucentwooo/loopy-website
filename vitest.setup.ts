import '@testing-library/jest-dom/vitest';

// jsdom has no matchMedia. Every query matches, so components render with motion off.
window.matchMedia = (query) => ({ matches: true, media: query }) as MediaQueryList;
