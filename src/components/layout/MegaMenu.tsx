'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { mainNavigation } from '@/config/navigation';
import { formatPrice } from '@/lib/utils';
import { getCategoryProducts } from '@/lib/mock-data';
import type { NavigationItem } from '@/types';

const OPEN_DELAY_MS = 180;
const CLOSE_DELAY_MS = 250;

export function MegaMenu() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [activeSubMenu, setActiveSubMenu] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const schedule = (action: () => void, delay: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(action, delay);
  };

  const openMenu = (href: string) =>
    schedule(() => {
      setActiveMenu(href);
      setActiveSubMenu(null);
      setOpen(true);
    }, open ? 0 : OPEN_DELAY_MS);

  const closeMenu = () => schedule(() => setOpen(false), CLOSE_DELAY_MS);

  const activeItem = mainNavigation.find((item) => item.href === activeMenu);

  return (
    <nav onMouseLeave={closeMenu} onMouseEnter={() => open && timer.current && clearTimeout(timer.current)}>
      <div className="mx-auto max-w-7xl px-4">
        <ul className="flex items-center justify-center gap-1">
          {mainNavigation.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`block px-4 py-3 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  open && activeMenu === item.href
                    ? 'text-gold border-b-2 border-gold'
                    : 'text-primary hover:text-gold border-b-2 border-transparent'
                }`}
                onMouseEnter={() => openMenu(item.href)}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {activeItem?.children && (
        <div
          className={`absolute left-0 right-0 z-50 bg-white border-t border-border shadow-lg transition-all duration-300 ease-out ${
            open ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
          }`}
        >
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex items-center gap-1 py-3 border-b border-border-light overflow-x-auto">
              {activeItem.children.map((sub) => (
                <Link
                  key={sub.href}
                  href={sub.href}
                  className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                    activeSubMenu === sub.href
                      ? 'text-gold border-b-2 border-gold'
                      : 'text-text-light hover:text-gold border-b-2 border-transparent'
                  }`}
                  onMouseEnter={() => setActiveSubMenu(sub.href)}
                >
                  {sub.label}
                </Link>
              ))}
            </div>

            <SubContent
              items={activeItem.children}
              activeSubMenu={activeSubMenu}
              parentHref={activeItem.href}
            />
          </div>
        </div>
      )}
    </nav>
  );
}

function SubContent({ items, activeSubMenu, parentHref }: { items: NavigationItem[]; activeSubMenu: string | null; parentHref: string }) {
  const activeSub = items.find((item) => item.href === activeSubMenu);

  if (!activeSub?.children) {
    const popular = getCategoryProducts(parentHref.replace('/kategoria/', '').split('/')).slice(0, 6);
    return (
      <div className="py-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-4">Popularne</p>
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {popular.map((product) => (
            <Link
              key={product.id}
              href={`/produkt/${product.slug}`}
              className="group text-center"
            >
              <div className="relative w-full aspect-square bg-white rounded-sm mb-2 overflow-hidden">
                <Image
                  src={product.images[0].url}
                  alt={product.name}
                  fill
                  sizes="150px"
                  className="object-contain transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <p className="text-xs font-medium group-hover:text-gold transition-colors line-clamp-2">
                {product.name}
              </p>
              <p className="text-xs text-text-muted mt-0.5">{formatPrice(product.price)}</p>
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-8 gap-y-4">
        {activeSub.children.map((child) => (
          <div key={child.href}>
            <Link
              href={child.href}
              className="text-sm font-semibold text-primary hover:text-gold transition-colors"
            >
              {child.label}
            </Link>
            {child.children && (
              <ul className="mt-1.5 space-y-1">
                {child.children.map((grandchild) => (
                  <li key={grandchild.href}>
                    <Link
                      href={grandchild.href}
                      className="text-sm text-text-light hover:text-gold transition-colors"
                    >
                      {grandchild.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-border-light">
        <Link
          href={activeSub.href}
          className="text-xs font-semibold uppercase tracking-wider text-gold hover:underline"
        >
          Zobacz wszystko: {activeSub.label} →
        </Link>
      </div>
    </div>
  );
}
