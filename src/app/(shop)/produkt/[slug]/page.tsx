import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductPageClient } from './ProductPageClient';
import { mockAllProducts, getRelatedProducts } from '@/lib/mock-data';

type Props = {
  params: Promise<{ slug: string }>;
};

const findProduct = (slug: string) => mockAllProducts.find((p) => p.slug === slug);

export async function generateStaticParams() {
  return mockAllProducts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) return {};
  const description = product.description.slice(0, 160) || `${product.name} - kup w sklepie Susetti`;
  return {
    title: product.name,
    description,
    openGraph: {
      title: product.name,
      description,
      images: product.images[0]?.url ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = findProduct(slug);
  if (!product) notFound();

  return <ProductPageClient product={{ ...product, relatedProducts: getRelatedProducts(product) }} />;
}
