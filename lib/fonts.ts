import { Instrument_Serif, Plus_Jakarta_Sans } from 'next/font/google';
export const fontSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-serif',
  display: 'swap',
});

export const fontSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const fontVariables = `${fontSerif.variable} ${fontSans.variable}`;
