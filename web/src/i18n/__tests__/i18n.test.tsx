import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LanguageSelect } from '../../components/LanguageSelect';
import { PatternTitle, Text } from '../../components/Text';
import { patterns } from '../../data/patterns';
import { en, messages, patternTitles } from '../messages';

function placeholders(text: string): string[] {
  return (text.match(/\{\w+\}/g) ?? []).sort();
}

describe('translations', () => {
  it.each(Object.entries(messages))('fills in every message in %s', (_locale, translated) => {
    for (const [key, text] of Object.entries(translated)) {
      expect(text, key).not.toBe('');
      expect(placeholders(text), key).toEqual(placeholders(en[key as keyof typeof en]));
    }
  });

  it.each(Object.entries(patternTitles))('translates every pattern title in %s', (_locale, titles) => {
    expect(Object.keys(titles).sort()).toEqual(patterns.map(({ slug }) => slug).sort());
  });

  it('switches language, remembers it and marks translated text', async () => {
    const user = userEvent.setup();
    render(
      <>
        <LanguageSelect />
        <p>
          <Text id="index.count" values={{ visible: 2, total: 23 }} />
        </p>
        <PatternTitle pattern={{ slug: 'observer', name: 'Observer' }} />
        <PatternTitle pattern={{ slug: 'unlisted', name: 'Unlisted' }} />
      </>,
    );
    expect(screen.getByText('Showing 2 of 23 patterns')).toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'Español');

    expect(screen.getByText('Mostrando 2 de 23 patrones')).toHaveAttribute('lang', 'es');
    expect(screen.getByText('Observador (Observer)')).toHaveAttribute('lang', 'es');
    expect(screen.getByText('Unlisted')).toBeInTheDocument();
    expect(window.localStorage.getItem('design-bible-locale')).toBe('es');
  });
});
