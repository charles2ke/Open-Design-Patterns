import type { ReactNode } from 'react';
import { Text } from './Text';

interface EmptyStateProps {
  onReset: () => void;
  message?: ReactNode;
}

export function EmptyState({
  onReset,
  message = <Text id="search.empty" />,
}: EmptyStateProps) {
  return (
    <section className="empty-state">
      <p>{message}</p>
      <button type="button" className="empty-state__reset" onClick={onReset}>
        <Text id="search.clear" />
      </button>
    </section>
  );
}
