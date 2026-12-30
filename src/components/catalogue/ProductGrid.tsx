"use client";

import { Product } from "@/data/products";
import { ProductCard } from "./ProductCard";


interface ProductGridProps {
  products: Product[];
  viewMode: 'grid' | 'list';
  onReset: () => void;
}

export function ProductGrid({ products, viewMode, onReset }: ProductGridProps) {

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <p className="text-text-muted font-inter mb-6">
          Aucune référence ne correspond à votre sélection.<br/>
          Modifiez vos filtres ou précisez votre besoin par e-mail.
        </p>
        <div className="flex gap-4">
          <button onClick={onReset} className="bg-transparent border border-border text-text-muted hover:text-text-secondary hover:border-border-hover px-4 py-2 rounded-[4px] text-sm font-inter transition-colors duration-200">
            Réinitialiser les filtres
          </button>
          <a href="mailto:contact.visionadequate@gmail.com" className="bg-transparent border border-border text-text-secondary hover:text-text-primary hover:border-accent px-4 py-2 rounded-[4px] text-sm font-inter transition-colors duration-200">
            Nous contacter
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16">
        <div
          className="grid grid-cols-1 min-[940px]:grid-cols-2 min-[1270px]:grid-cols-3 border-t border-l border-[#111]"
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} viewMode={viewMode} />
          ))}
        </div>

    </div>
  );
}
