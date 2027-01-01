import type { ReactNode } from 'react';

interface PatternArticleHeaderProps {
  title: ReactNode;
  intent: string;
  category: string;
}

export function PatternArticleHeader({ title, intent, category }: PatternArticleHeaderProps) {
  return (
    <>
      <header className="header">
        <h1>{title}</h1>
        <p className="header__subtitle">{intent}</p>
      </header>
      <p className="pattern-detail__category">{category}</p>
    </>
  );
}
