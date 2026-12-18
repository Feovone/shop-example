import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { WishlistContent } from './WishlistContent';

export const metadata: Metadata = {
  title: 'Ulubione',
};

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-12">
      <Breadcrumbs items={[
        { label: 'Moje konto', href: '/konto' },
        { label: 'Ulubione' },
      ]} />

      <h1 className="text-2xl md:text-3xl font-serif font-bold mt-4 mb-8">Ulubione</h1>

      <WishlistContent />
    </div>
  );
}
