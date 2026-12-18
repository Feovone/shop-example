'use client';

import { useMemo, useRef, useState } from 'react';
import { Filter, X } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ProductGrid } from '@/components/product/ProductGrid';
import { FilterSidebar, ActiveFilterTags } from '@/components/catalog/FilterSidebar';
import { SortDropdown } from '@/components/catalog/SortDropdown';
import { Pagination } from '@/components/ui/Pagination';
import { getCategoryProducts } from '@/lib/mock-data';
import { applyFilters, buildFilterGroups, getPriceBounds, sortProducts, type PriceRange } from '@/lib/catalog';
import type { ActiveFilters } from '@/types';

const PER_PAGE = 12;

function prettify(segment: string): string {
  return segment
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

interface CategoryPageClientProps {
  slug: string;
}

export function CategoryPageClient({ slug }: CategoryPageClientProps) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activeFilters, setActiveFilters] = useState<ActiveFilters>({});
  const [sort, setSort] = useState('default');
  const [priceFilter, setPriceFilter] = useState<PriceRange | null>(null);

  const segments = slug.split('/');

  const breadcrumbItems = segments.map((seg, i) => {
    const path = '/kategoria/' + segments.slice(0, i + 1).join('/');
    const isLast = i === segments.length - 1;
    return { label: prettify(seg), href: isLast ? undefined : path };
  });

  const firstSegment = prettify(segments[0]);
  const lastSegment = prettify(segments[segments.length - 1]);
  const categoryName = segments.length > 1 && firstSegment !== lastSegment
    ? `${firstSegment} ${lastSegment}`
    : firstSegment;

  const router = useRouter();
  const pathname = usePathname();
  const urlPage = Math.max(1, Math.floor(Number(useSearchParams().get('page'))) || 1);
  const [extendedFrom, setExtendedFrom] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const pageUrl = (page: number) => (page > 1 ? `${pathname}?page=${page}` : pathname);

  const resetPaging = () => {
    setExtendedFrom(null);
    router.replace(pageUrl(1), { scroll: false });
  };

  const handleSortChange = (value: string) => {
    setSort(value);
    resetPaging();
  };

  const handlePriceChange = (min: number, max: number) => {
    setPriceFilter({ min, max: max || Number.MAX_SAFE_INTEGER });
    resetPaging();
  };

  const clearAll = () => {
    setActiveFilters({});
    setPriceFilter(null);
    resetPaging();
  };

  const handleFilterChange = (attrSlug: string, valSlug: string) => {
    resetPaging();
    setActiveFilters((prev) => {
      const current = prev[attrSlug] ?? [];
      const updated = current.includes(valSlug)
        ? current.filter((v) => v !== valSlug)
        : [...current, valSlug];
      if (updated.length === 0) {
        const next = { ...prev };
        delete next[attrSlug];
        return next;
      }
      return { ...prev, [attrSlug]: updated };
    });
  };

  const categoryProducts = useMemo(() => getCategoryProducts(slug.split('/')), [slug]);
  const filterGroups = useMemo(() => buildFilterGroups(categoryProducts), [categoryProducts]);
  const priceBounds = useMemo(() => getPriceBounds(categoryProducts), [categoryProducts]);
  const products = sortProducts(applyFilters(categoryProducts, activeFilters, priceFilter), sort);
  const totalPages = Math.ceil(products.length / PER_PAGE);
  const currentPage = Math.min(urlPage, Math.max(totalPages, 1));
  const startPage = extendedFrom !== null && extendedFrom <= currentPage ? extendedFrom : currentPage;
  const visibleProducts = products.slice((startPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const nextPageCount = Math.min(PER_PAGE, products.length - currentPage * PER_PAGE);

  const goToPage = (target: number) => {
    setExtendedFrom(null);
    router.push(pageUrl(target), { scroll: false });
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const loadMore = () => {
    setExtendedFrom(startPage);
    router.replace(pageUrl(currentPage + 1), { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12">
      <Breadcrumbs items={breadcrumbItems} />

      <h1 className="text-2xl md:text-3xl font-serif font-bold mb-6">{categoryName}</h1>

      <div className="flex gap-8">
        <div className="hidden md:block w-64 flex-shrink-0">
          <FilterSidebar
            filterGroups={filterGroups}
            activeFilters={activeFilters}
            onFilterChange={handleFilterChange}
            onClearAll={clearAll}
            priceRange={priceBounds}
            onPriceChange={handlePriceChange}
          />
        </div>

        <div ref={gridRef} className="flex-1 min-w-0 scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="md:hidden flex items-center gap-2 text-sm font-medium border border-border rounded h-9 px-3"
              >
                <Filter className="w-4 h-4" />
                Filtry
              </button>
              <p className="text-sm text-text-muted">
                {products.length} {products.length === 1 ? 'produkt' : 'produktów'}
              </p>
            </div>
            <SortDropdown value={sort} onChange={handleSortChange} />
          </div>

          <ActiveFilterTags
            activeFilters={activeFilters}
            filterGroups={filterGroups}
            onRemove={handleFilterChange}
            onClearAll={clearAll}
          />

          <ProductGrid products={visibleProducts} />

          {nextPageCount > 0 && (
            <button
              type="button"
              onClick={loadMore}
              className="mt-8 mx-auto block w-full md:w-[calc((100%-3rem)*2/3+1.5rem)] lg:w-[calc(50%-0.75rem)] h-12 rounded-lg bg-gold text-white font-medium hover:bg-gold-dark transition-colors"
            >
              Pokaż jeszcze {nextPageCount}
            </button>
          )}

          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={goToPage} />
        </div>
      </div>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileFiltersOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-white overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="font-semibold">Filtry</h3>
              <button onClick={() => setMobileFiltersOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              <FilterSidebar
                filterGroups={filterGroups}
                activeFilters={activeFilters}
                onFilterChange={handleFilterChange}
                onClearAll={clearAll}
                priceRange={priceBounds}
                onPriceChange={handlePriceChange}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
