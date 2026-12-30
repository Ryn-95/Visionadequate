"use client";

import { useState, useMemo } from "react";
import { RentalLinks } from "@/components/catalogue/RentalLinks";
import { products } from "@/data/products";
import { FilterSidebar } from "@/components/catalogue/FilterSidebar";
import { SortBar } from "@/components/catalogue/SortBar";
import { ProductGrid } from "@/components/catalogue/ProductGrid";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";

export default function Catalogue() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('relevance');
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  
  const [filters, setFilters] = useState({
    category: null as string | null,
    availableOnly: false,
    brands: [] as string[],
    priceRange: [0, 2000] as [number, number],
    sensorFormat: [] as string[]
  });

  // Derived state: counts
  const counts = useMemo(() => {
    const acc: Record<string, number> = { all: products.length };
    products.forEach(p => {
      acc[p.category] = (acc[p.category] || 0) + 1;
    });
    return acc;
  }, []);

  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  // "A7 IV", "a7iv" et "A7-IV" doivent retrouver le même appareil.
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      if (searchQuery && !normalize(`${p.brand} ${p.model} ${p.subcategory} ${p.id}`).includes(normalize(searchQuery))) return false;
      if (filters.category && filters.category !== 'all' && p.category !== filters.category) return false;
      if (filters.availableOnly && (!p.available || p.status)) return false;
      if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false;
      if (p.pricePerDay < filters.priceRange[0] || p.pricePerDay > filters.priceRange[1]) return false;
      if (filters.sensorFormat.length > 0 && (!p.sensorFormat || !filters.sensorFormat.includes(p.sensorFormat))) return false;
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.pricePerDay - b.pricePerDay;
      if (sortBy === 'price_desc') return b.pricePerDay - a.pricePerDay;
      if (sortBy === 'new') return (b.badge === 'NOUVEAU' ? 1 : 0) - (a.badge === 'NOUVEAU' ? 1 : 0);
      if (sortBy === 'availability') return (b.available ? 1 : 0) - (a.available ? 1 : 0);
      return 0; // relevance
    });
  }, [filters, sortBy, searchQuery]);

  function resetSearch() {
    setFilters({ category: null, availableOnly: false, brands: [], priceRange: [0, 2000], sensorFormat: [] });
    setSearchQuery("");
  }

  return (
    <div className="min-h-screen bg-[#F4F4F0] text-[#111] font-sans selection:bg-[#111] selection:text-white">
      <Header variant="default" />

      <main className="pt-[72px] md:pt-[96px]">
        <div className="px-6 md:px-12 py-7 border-b border-[#111]">
          <h1 className="font-black uppercase tracking-tight leading-tight text-2xl md:text-4xl">Location de matériel photo et vidéo</h1>
          <p className="text-sm text-neutral-700 mt-2 mb-5">Comparez les tarifs à la journée. Retrait à Garges-lès-Gonesse (95) ou livraison sur devis en Île-de-France.</p>
          <RentalLinks />
        </div>
        <div className="flex flex-col md:flex-row min-h-screen">
        {/* MOBILE FILTER TOGGLE */}
        <button 
          onClick={() => setShowMobileFilters(!showMobileFilters)}
          className="md:hidden w-full py-4 px-6 border-b border-[#111] flex justify-between items-center bg-[#F4F4F0] text-xs font-bold uppercase tracking-widest sticky top-[72px] z-40"
        >
          <span>{showMobileFilters ? "Masquer les filtres" : "Filtres & Catégories"}</span>
          <span className="font-mono bg-[#111] text-white px-2 py-0.5 rounded-full text-[10px]">{filteredProducts.length}</span>
        </button>

        {/* SIDEBAR */}
        <div className={`w-full md:w-[320px] shrink-0 border-b md:border-b-0 md:border-r border-[#111] bg-[#F4F4F0] ${showMobileFilters ? 'block' : 'hidden md:block'}`}>
          <FilterSidebar filters={filters} setFilters={setFilters} counts={counts} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        </div>

        {/* MAIN CONTENT */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#F4F4F0]">
          <div className="border-b border-[#111] px-6 md:px-12">
            <SortBar 
              count={filteredProducts.length} 
              viewMode={viewMode} 
              onViewModeChange={setViewMode}
              sortBy={sortBy}
              onSortChange={setSortBy}
            />
          </div>
          <div className="p-6 md:p-12">
            <ProductGrid products={filteredProducts} viewMode={viewMode} onReset={resetSearch} />
          </div>
        </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
