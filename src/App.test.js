import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  window.location.hash = '';
});

test('renders the sector chooser at the root', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /what can we help you build/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /building & maintenance/i })).toHaveAttribute('href', '#building');
  expect(screen.getByRole('link', { name: /software tech/i })).toHaveAttribute('href', '#software-tech');
  expect(screen.getByRole('link', { name: /kevinsons homesafe/i })).toHaveAttribute('href', '#healthy-home-tech');
});

test('opens the admin sign-in from the discreet landing-page footer control', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /admin login/i }));
  expect(screen.getByPlaceholderText(/admin@yourdomain.com/i)).toBeInTheDocument();
});

test('keeps the current maintenance page under building', () => {
  window.location.hash = '#building';
  render(<App />);
  expect(screen.getByRole('heading', { name: /reliable property repairs/i })).toBeInTheDocument();
});

test('provides a starter page for software technology', () => {
  window.location.hash = '#software-tech';
  render(<App />);
  expect(screen.getByRole('heading', { name: /technology that moves with your business/i })).toBeInTheDocument();
});

test('shows the HomeSafe product in the healthy home section', () => {
  window.location.hash = '#healthy-home-tech';
  render(<App />);
  expect(screen.getByRole('heading', { name: /practical products for safer homes/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /shower support handle/i })).toBeInTheDocument();
  expect(screen.getByText('NZ$40.00')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /enquire to purchase/i })).toHaveAttribute('href', expect.stringContaining('mailto:mail@kevinsons.nz'));
});
