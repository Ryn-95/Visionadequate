"use client";

import { recordEvent } from "@/lib/events";


import { statusLabel } from "@/lib/rental";
import { Product } from "@/data/products";
import Image from "next/image";
import Link from "next/link";
import { formatEuro } from "@/lib/pricing";

interface ProductCardProps {
  product: Product;
  viewMode: 'grid' | 'list';
}

export function ProductCard({ product, viewMode }: ProductCardProps) {
  
  const isGrid = viewMode === 'grid';
  
  return (
    <Link onClick={() => recordEvent({name:"select_item", product})} prefetch={false} href={`/catalogue/${product.id}`} className="group flex flex-col border-r border-b border-[#111] bg-[#F4F4F0] hover:bg-[#EBEBE6] transition-colors duration-300 h-full">
      {/* Zone Image */}
      <div className="relative aspect-[4/3] p-12 flex items-center justify-center overflow-hidden border-b border-[#111]">
        <span className="absolute top-3 left-3 bg-[#F4F4F0] px-2 py-1 text-[11px] font-bold z-10">{statusLabel(product)}</span>
        <Image
          src={product.imageUrl}
          width={600} height={450}
          unoptimized={!product.imageUrl.endsWith(".png")}
          sizes="(max-width: 640px) 85vw, 360px"
          alt={`${product.brand} ${product.model} en location`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        />
      </div>
      
      {/* Zone Info */}
      <div className="p-6 flex flex-col flex-grow justify-between">
        <div className="mb-8">
          <div className="text-[10px] font-bold text-[#666] uppercase tracking-[0.2em] mb-2">{product.brand}</div>
          <h3 className="text-xl xl:text-2xl font-black tracking-tight uppercase leading-tight [overflow-wrap:anywhere]">
            {product.model}
          </h3>
        </div>
        
        <div className="flex flex-wrap gap-3 justify-between items-end">
          <div className="flex flex-wrap gap-2">
            {product.specs.slice(0, 2).map((spec, i) => (
              <span key={i} className="text-[9px] font-mono text-[#555] uppercase tracking-widest bg-white border border-[#DDD] px-2 py-1">
                {spec}
              </span>
            ))}
          </div>
          <div className="ml-auto text-right">
            <div className="font-black text-xl leading-none">{formatEuro(product.pricePerDay)}€</div>
            <div className="text-[9px] font-bold text-[#666] uppercase tracking-widest mt-1">/ Jour</div>
          </div>
        </div>
        <p className="mt-3 text-xs">Dont {formatEuro(product.agencyFee)} € de frais inclus</p>
      </div>
    </Link>
  );
}
