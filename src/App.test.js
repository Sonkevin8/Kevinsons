import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  window.location.hash = '';
});

test('renders the sector chooser at the root', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /what can we help you build/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /building & maintenance/i })).toHaveAttribute('href', '#building');
  expect(screen.getByRole('link', { name: /software tech/i })).toHaveAttribute('href', '#software-tech');
  expect(screen.getByRole('link', { name: /healthy home tech/i })).toHaveAttribute('href', '#healthy-home-tech');
});

test('keeps the current maintenance page under building', () => {
  window.location.hash = '#building';
  render(<App />);
  expect(screen.getByRole('heading', { name: /reliable property repairs/i })).toBeInTheDocument();
});

test('provides starter pages for the new sectors', () => {
  window.location.hash = '#software-tech';
  const { unmount } = render(<App />);
  expect(screen.getByRole('heading', { name: /technology that moves with your business/i })).toBeInTheDocument();

  unmount();
  window.location.hash = '#healthy-home-tech';
  render(<App />);
  expect(screen.getByRole('heading', { name: /better technology for the way home feels/i })).toBeInTheDocument();
});
