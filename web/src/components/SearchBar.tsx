import { useEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from '../i18n/useTranslation';
import { Text } from './Text';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  label?: ReactNode;
  id?: string;
  placeholder?: string;
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof Element && target.matches('input, textarea, select');
}

/** A search field that `/` focuses from anywhere on the page. */
export function SearchBar({
  value,
  onChange,
  label = <Text id="search.label" />,
  id = 'pattern-search',
  placeholder,
}: SearchBarProps) {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !isTyping(event.target)) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="search-bar">
      <label className="search-bar__label" htmlFor={id}>
        {label}
      </label>
      <kbd className="search-bar__shortcut" aria-hidden="true">
        /
      </kbd>
      <input
        ref={inputRef}
        id={id}
        className="search-bar__input"
        type="search"
        aria-keyshortcuts="/"
        placeholder={placeholder ?? t('search.placeholder')}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}
