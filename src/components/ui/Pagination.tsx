'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl?: string;
  searchParams?: Record<string, string>;
  onPageChange?: (page: number) => void;
}

const ITEM_CLASS = 'flex items-center justify-center w-9 h-9 rounded-sm text-sm transition-colors';

export function Pagination({ currentPage, totalPages, baseUrl = '', searchParams = {}, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const getPageUrl = (page: number) => {
    const params = new URLSearchParams(searchParams);
    if (page > 1) {
      params.set('page', String(page));
    } else {
      params.delete('page');
    }
    const qs = params.toString();
    return qs ? `${baseUrl}?${qs}` : baseUrl;
  };

  const renderItem = (page: number, className: string, children: ReactNode, label?: string) =>
    onPageChange ? (
      <button type="button" onClick={() => onPageChange(page)} className={className} aria-label={label}>
        {children}
      </button>
    ) : (
      <Link href={getPageUrl(page)} className={className} aria-label={label}>
        {children}
      </Link>
    );

  const pages = generatePageNumbers(currentPage, totalPages);

  return (
    <nav aria-label="Paginacja" className="flex items-center justify-center gap-1 mt-8">
      {renderItem(
        currentPage - 1,
        cn(ITEM_CLASS, currentPage <= 1 ? 'pointer-events-none opacity-30' : 'hover:bg-bg-secondary'),
        <ChevronLeft className="w-4 h-4" />,
        'Poprzednia strona'
      )}

      {pages.map((page, i) =>
        page === '...' ? (
          <span key={`dots-${i}`} className="w-9 h-9 flex items-center justify-center text-text-muted text-sm">
            ...
          </span>
        ) : (
          <span key={page}>
            {renderItem(
              page,
              cn(ITEM_CLASS, 'font-medium', page === currentPage ? 'bg-primary text-white' : 'hover:bg-bg-secondary'),
              page
            )}
          </span>
        )
      )}

      {renderItem(
        currentPage + 1,
        cn(ITEM_CLASS, currentPage >= totalPages ? 'pointer-events-none opacity-30' : 'hover:bg-bg-secondary'),
        <ChevronRight className="w-4 h-4" />,
        'Następna strona'
      )}
    </nav>
  );
}

function generatePageNumbers(current: number, total: number): (number | '...')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: (number | '...')[] = [1];

  if (current > 3) pages.push('...');

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  if (current < total - 2) pages.push('...');

  pages.push(total);

  return pages;
}
