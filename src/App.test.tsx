import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('يعرض أزرار التنقل الأساسية', async () => {
  render(<App />);
  expect(await screen.findByRole('button', { name: /hem/i })).toBeInTheDocument();
  expect(await screen.findByRole('button', { name: /bokningar/i })).toBeInTheDocument();
});
