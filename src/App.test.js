import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Kevinsons maintenance branding', () => {
  render(<App />);
  expect(screen.getByText(/Complete Maintenance Solutions/i)).toBeInTheDocument();
  expect(
    screen.getByText(/all aspects of residential and commercial maintenance work/i)
  ).toBeInTheDocument();
});
