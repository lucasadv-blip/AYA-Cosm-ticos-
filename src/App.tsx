import { useState, useEffect, useMemo } from 'react';
import { Star, Play, X, Pencil, MessageSquare, Video as VideoIcon, Plus, Minus, ShoppingBag, Search, Check, Truck, Eye } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useStorefrontData } from '@/hooks/useStorefrontData';
import type { Product, Review, Video as VideoType } from '@/types';

const FALLBACK_TENANT_ID = '11111111-1111-1111-1111-111111111111';

type CartItem = { product: Product; quantity: number };

type EditModalData = {
  product: Product;
  name: string;
  description: string;
  price: string;
  image_path: string;
};

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<string>(
    window.location.pathname === '/admin' ? '/admin' : '/'
  );

  useEffect(() => {
    const handler = () => setCurrentRoute(window.location.pathname === '/admin' ? '/admin' : '/');
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentRoute(path);
    window.scrollTo(0, 0);
  };

  return currentRoute === '/admin'
    ? <DashboardView onNavigateToStore={() => navigateTo('/')} />
    : <StorefrontView onNavigateToAdmin={() => navigateTo('/admin')} />;
}

// =====================================================================
// STOREFRONT VIEW
// =====================================================================
function StorefrontView({ onNavigateToAdmin }: { onNavigateToAdmin: () => void }) {
  const { products, reviews, videos, loading, error, submitReview, submitOrder, updateProduct } = useStorefrontData(FALLBACK_TENANT_ID);

  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('Todas');
  const [busca, setBusca] = useState('');
  const [carrinho, setCarrinho] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [videosOpen, setVideosOpen] = useState(false);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({ author_name: '', rating: 5, comment: '', product_id: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Admin mode (quick edit)
  const [adminMode, setAdminMode] = useState(false);
  const [editModal, setEditModal] = useState<EditModalData | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editSuccess, setEditSuccess] = useState(false);

  // Checkout form
  const [checkoutForm, setCheckoutForm] = useState({ name: '', email: '', phone: '', address: '', city: '', zip: '' });
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const categorias = useMemo(() => {
    const cats = new Set(products.map(p => p.category));
    return ['Todas', ...Array.from(cats).sort()];
  }, [products]);

  const produtosFiltrados = useMemo(() => {
    return products.filter(p => {
      const bateCat = categoriaAtiva === 'Todas' || p.category === categoriaAtiva;
      const bateBusca = p.name.toLowerCase().includes(busca.toLowerCase()) || p.description.toLowerCase().includes(busca.toLowerCase());
      return bateCat && bateBusca;
    });
  }, [products, categoriaAtiva, busca]);

  const produtosDestaque = useMemo(() => products.filter(p => p.featured).slice(0, 4), [products]);

  const totalItens = carrinho.reduce((a, b) => a + b.quantidade, 0);
  const subtotal = carrinho.reduce((a, b) => a + Number(b.product.price) * b.quantidade, 0);
  const frete = subtotal >= 300 ? 0 : subtotal > 0 ? 29.90 : 0;
  const totalGeral = subtotal + frete;

  const addToCart = (product: Product) => {
    setCarrinho(prev => {
      const exists = prev.find(i => i.product.id === product.id);
      if (exists) return prev.map(i => i.product.id === product.id ? { ...i, quantidade: i.quantidade + 1 } : i);
      return [...prev, { product, quantidade: 1 }];
    });
    setCartOpen(true);
  };

  const updateQty = (id: string, delta: number) => {
    setCarrinho(prev => prev.flatMap(i => {
      if (i.product.id !== id) return [i];
      const q = i.quantidade + delta;
      return q > 0 ? [{ ...i, quantidade: q }] : [];
    }));
  };

  const formatPrice = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const openReviewForm = (productId: string) => {
    setReviewForm({ author_name: '', rating: 5, comment: '', product_id: productId });
    setReviewFormOpen(true);
    setReviewSuccess(false);
  };

  const handleReviewSubmit = async () => {
    if (!reviewForm.author_name.trim() || !reviewForm.comment.trim() || !reviewForm.product_id) return;
    setSubmittingReview(true);
    const { error } = await submitReview({
      product_id: reviewForm.product_id,
      author_name: reviewForm.author_name.trim(),
      rating: reviewForm.rating,
      comment: reviewForm.comment.trim(),
    });
    setSubmittingReview(false);
    if (error) { setCheckoutError(error); return; }
    setReviewSuccess(true);
    setTimeout(() => setReviewFormOpen(false), 1500);
  };

  const handleCheckout = async () => {
    if (!checkoutForm.name.trim() || !checkoutForm.address.trim()) {
      setCheckoutError('Preencha pelo menos nome e endereço.');
      return;
    }
    if (carrinho.length === 0) return;
    setCheckoutSubmitting(true);
    setCheckoutError(null);

    const itemsDesc = carrinho.map(i => `${i.quantidade}x ${i.product.name}`).join(', ');
    const { error } = await submitOrder({
      customer_name: checkoutForm.name.trim(),
      items_description: itemsDesc,
      items_count: totalItens,
      subtotal,
      shipping_cost: frete,
      total: totalGeral,
    });

    setCheckoutSubmitting(false);
    if (error) { setCheckoutError(error); return; }
    setCheckoutSuccess(true);
    setCarrinho([]);
    setTimeout(() => { setCheckoutOpen(false); setCheckoutSuccess(false); }, 2500);
  };

  const handleProductEdit = async () => {
    if (!editModal) return;
    setEditSaving(true);
    const { error } = await updateProduct(editModal.product.id, {
      name: editModal.name,
      description: editModal.description,
      price: parseFloat(editModal.price) || 0,
      image_path: editModal.image_path,
    });
    setEditSaving(false);
    if (error) return;
    setEditSuccess(true);
    setTimeout(() => { setEditModal(null); setEditSuccess(false); }, 1000);
  };

  const reviewsForProduct = (productId: string) => reviews.filter(r => r.product_id === productId);
  const avgRating = (productId: string) => {
    const rs = reviewsForProduct(productId);
    if (rs.length === 0) return null;
    return rs.reduce((a, r) => a + r.rating, 0) / rs.length;
  };

  return (
    <div className="min-h-screen bg-[#080A08] text-white flex flex-col justify-between font-sans antialiased">
      {/* HEADER */}
      <header className="border-b border-[#1A221A] bg-[#0B0F0B]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-3 cursor-pointer group shrink-0" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
  <img
    src="/images/Logo_AYA_Cosmetico.jpg"
    alt="AYA Cosméticos"
    className="h-11 w-11 rounded-full object-cover shadow-lg shadow-emerald-950/50 group-hover:scale-105 transition-transform"
  />
  <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-white block">
    AYA Cosméticos
  </span>
</div>

          <div className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <input type="text" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar produtos..."
                className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC] transition-all" />
              <Search size={14} className="absolute right-3 top-3 text-gray-500" />
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
            <button onClick={() => setMobileSearchOpen(!mobileSearchOpen)} className="md:hidden p-2.5 bg-[#121812] border border-[#223022] rounded-xl text-gray-400" aria-label="Buscar">
              <Search size={16} />
            </button>
            <button onClick={() => setReviewsOpen(true)} className="relative p-2.5 bg-[#121812] hover:bg-[#1A221A] border border-[#223022] rounded-xl text-gray-400 hover:text-[#86EFAC] transition-all" aria-label="Avaliações">
              <Star size={16} />
            </button>
            <button onClick={() => setVideosOpen(true)} className="relative p-2.5 bg-[#121812] hover:bg-[#1A221A] border border-[#223022] rounded-xl text-gray-400 hover:text-[#86EFAC] transition-all" aria-label="Vídeos">
              <VideoIcon size={16} />
            </button>
            <button onClick={() => setCartOpen(true)} className="flex items-center gap-2 bg-[#121812] px-3 sm:px-4 py-2.5 rounded-xl border border-[#223022] hover:border-[#2E422E] transition-all">
              <ShoppingBag size={16} className="text-gray-300" />
              <div className="text-xs hidden sm:block">
                <span className="font-semibold text-gray-300 block leading-none">{totalItens} itens</span>
                <span className="font-mono text-[#86EFAC] font-bold text-[11px]">{formatPrice(subtotal)}</span>
              </div>
              {totalItens > 0 && <span className="sm:hidden bg-[#86EFAC] text-[#080A08] text-[10px] font-bold px-1.5 py-0.5 rounded-full">{totalItens}</span>}
            </button>
            <button onClick={() => setAdminMode(!adminMode)} className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all border ${adminMode ? 'bg-[#86EFAC] text-[#080A08] border-[#86EFAC]' : 'bg-[#121812] text-gray-400 border-[#223022] hover:text-[#86EFAC]'}`} title="Modo edição rápida">
              <Pencil size={14} className="inline" />
            </button>
            <button onClick={onNavigateToAdmin} className="bg-[#86EFAC] hover:bg-[#6EE7B7] text-[#080A08] px-4 sm:px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-950/40 hover:scale-[1.02]">
              Painel
            </button>
          </div>
        </div>

        {/* MOBILE SEARCH */}
        {mobileSearchOpen && (
          <div className="md:hidden px-4 pb-3">
            <div className="relative">
              <input type="text" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar produtos..." autoFocus
                className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
              <Search size={14} className="absolute right-3 top-3 text-gray-500" />
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#1A221A] bg-gradient-to-b from-[#0E150E] via-[#080A08] to-[#080A08]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-64 bg-[#86EFAC]/5 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="max-w-[1400px] mx-auto px-6 py-16 md:py-20 relative z-10">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="text-center md:text-left space-y-6">
              <span className="inline-flex items-center gap-2 bg-[#142014] text-[#86EFAC] text-[11px] font-mono font-bold px-4 py-1.5 rounded-full border border-[#233823]">
                <span className="w-2 h-2 rounded-full bg-[#86EFAC] animate-pulse"></span>
                COSMÉTICOS PROFISSIONAIS • FEITO EM UBERLÂNDIA
              </span>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight text-white leading-tight">
                Beleza que vem da<br />
                <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-[#86EFAC] to-[#34D399]">natureza e da ciência</span>
              </h1>
              <p className="text-sm md:text-base text-gray-400 max-w-xl mx-auto md:mx-0 font-normal leading-relaxed">
                Tratamentos capilares, cuidados masculinos, unhas e bem-estar. Produtos com formulação profissional direto da nossa fábrica para o seu ritual de beleza.
              </p>
              <div className="flex gap-3 justify-center md:justify-start">
                <button onClick={() => document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-[#86EFAC] hover:bg-[#6EE7B7] text-[#080A08] font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-950/40 hover:scale-[1.02]">
                  Ver Catálogo
                </button>
                <button onClick={() => setVideosOpen(true)}
                  className="bg-[#121812] hover:bg-[#1A221A] text-gray-300 border border-[#223022] hover:border-[#86EFAC] font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-all">
                  Assistir Vídeos
                </button>
              </div>
            </div>
            <div className="hidden md:block relative">
              <div className="absolute inset-0 bg-[#86EFAC]/10 blur-[80px] rounded-full"></div>
              <img
                src="/images/Kit.jpg"
                alt="AYA Cosméticos"
                className="relative rounded-3xl object-cover w-full h-80 shadow-2xl shadow-emerald-950/50 border border-[#1A221A]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* MAIN */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-12 flex-1 w-full space-y-12" id="catalogo">
        {/* FEATURED PRODUCTS */}
        {!loading && !error && produtosDestaque.length > 0 && (
          <section className="space-y-6">
            <div className="flex items-center gap-2">
              <span className="w-1 h-6 bg-[#86EFAC] rounded-full"></span>
              <div>
                <h2 className="text-xl font-bold text-white">Destaques da Semana</h2>
                <p className="text-xs text-gray-500">Os produtos preferidos das nossas clientes</p>
              </div>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {produtosDestaque.map(prod => {
                const avg = avgRating(prod.id);
                return (
                  <div key={prod.id} className="bg-[#0E120E] border border-[#1A221A] rounded-2xl overflow-hidden flex flex-col hover:border-[#86EFAC]/40 transition-all duration-300 group hover:-translate-y-1 cursor-pointer"
                    onClick={() => setDetailProduct(prod)}>
                    <div className="h-40 sm:h-48 overflow-hidden relative bg-[#121812]">
                      <img src={prod.image_path} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0E120E] via-transparent to-transparent"></div>
                      <span className="absolute top-2 left-2 bg-[#86EFAC] text-[#080A08] text-[9px] font-bold px-2 py-0.5 rounded-md uppercase">Destaque</span>
                    </div>
                    <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2">
                      <div>
                        <h3 className="font-bold text-white text-xs sm:text-sm leading-snug line-clamp-2 group-hover:text-[#86EFAC] transition-colors">{prod.name}</h3>
                        {avg !== null && (
                          <div className="flex gap-0.5 mt-1">
                            {[1,2,3,4,5].map(n => <Star key={n} size={10} className={n <= Math.round(avg) ? 'text-[#86EFAC] fill-[#86EFAC]' : 'text-gray-600'} />)}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-base sm:text-lg font-black text-white font-mono">{formatPrice(Number(prod.price))}</span>
                        <button onClick={(e) => { e.stopPropagation(); addToCart(prod); }}
                          className="bg-[#182618] hover:bg-[#86EFAC] text-[#86EFAC] hover:text-[#080A08] border border-[#283C28] px-2.5 py-1.5 rounded-lg text-[10px] font-bold transition-all active:scale-95 flex items-center gap-1">
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* FILTERS */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-[#0E130E] border border-[#1C261C] p-3 rounded-2xl">
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
            {categorias.map(cat => (
              <button key={cat} onClick={() => setCategoriaAtiva(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${categoriaAtiva === cat ? 'bg-[#86EFAC] text-[#080A08] shadow-md shadow-emerald-950/40' : 'text-gray-400 hover:text-white hover:bg-[#151D15]'}`}>
                {cat}
              </button>
            ))}
          </div>
          <div className="text-xs text-gray-400 font-mono w-full sm:w-auto text-right pr-2">
            {produtosFiltrados.length} de {products.length} produtos
          </div>
        </div>

        {/* LOADING / ERROR */}
        {loading && <div className="text-center py-20 text-gray-500 text-sm">Carregando catálogo...</div>}
        {error && <div className="text-center py-20 text-red-400 text-sm">Erro ao carregar: {error}</div>}

        {/* PRODUCT GRID */}
        {!loading && !error && (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {produtosFiltrados.map(prod => {
              const avg = avgRating(prod.id);
              const prodReviews = reviewsForProduct(prod.id);
              return (
                <div key={prod.id} className="bg-[#0E120E] border border-[#1A221A] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#2E422E] transition-all duration-300 group hover:-translate-y-1 shadow-xl relative">
                  {/* IMAGE */}
                  <div className="h-44 sm:h-56 overflow-hidden relative bg-[#121812] cursor-pointer" onClick={() => setDetailProduct(prod)}>
                    <img src={prod.image_path} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 group-hover:opacity-100" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E120E] via-transparent to-transparent"></div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-10 h-10 bg-[#080A08]/80 backdrop-blur-md rounded-full flex items-center justify-center border border-[#86EFAC]/30">
                        <Eye size={16} className="text-[#86EFAC]" />
                      </div>
                    </div>
                    <span className="absolute top-3 left-3 bg-[#080A08]/90 backdrop-blur-md text-[10px] text-[#86EFAC] font-bold px-3 py-1 rounded-lg border border-[#223022]">{prod.category}</span>
                    {prod.size && <span className="absolute top-3 right-3 bg-[#080A08]/90 backdrop-blur-md text-[10px] text-gray-300 font-mono px-2.5 py-1 rounded-lg border border-[#223022]">{prod.size}</span>}
                    {prod.featured && <span className="absolute bottom-3 left-3 bg-[#86EFAC] text-[#080A08] text-[9px] font-bold px-2 py-0.5 rounded-md uppercase">Destaque</span>}
                    {adminMode && (
                      <button onClick={(e) => { e.stopPropagation(); setEditModal({ product: prod, name: prod.name, description: prod.description, price: String(prod.price), image_path: prod.image_path }); }}
                        className="absolute bottom-3 right-3 w-9 h-9 bg-[#86EFAC] text-[#080A08] rounded-lg flex items-center justify-center shadow-lg hover:scale-110 transition-transform" aria-label="Editar produto">
                        <Pencil size={15} />
                      </button>
                    )}
                  </div>

                  {/* INFO */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="font-bold text-white text-xs sm:text-sm leading-snug group-hover:text-[#86EFAC] transition-colors cursor-pointer" onClick={() => setDetailProduct(prod)}>{prod.name}</h3>
                      <p className="text-[11px] sm:text-xs text-gray-400 mt-1.5 line-clamp-2 leading-relaxed">{prod.description}</p>
                    </div>

                    {/* RATING */}
                    <div className="flex items-center gap-2">
                      {avg !== null ? (
                        <>
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(n => <Star key={n} size={11} className={n <= Math.round(avg) ? 'text-[#86EFAC] fill-[#86EFAC]' : 'text-gray-600'} />)}
                          </div>
                          <span className="text-[10px] text-gray-500">({prodReviews.length})</span>
                        </>
                      ) : (
                        <span className="text-[10px] text-gray-600">Sem avaliações</span>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#1C261C] flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-gray-500 uppercase block font-mono">Preço unit.</span>
                        <span className="text-base sm:text-lg font-black text-white font-mono tracking-tight">{formatPrice(Number(prod.price))}</span>
                      </div>
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <button onClick={() => openReviewForm(prod.id)} className="text-gray-500 hover:text-[#86EFAC] transition-colors p-1.5" aria-label="Avaliar">
                          <MessageSquare size={14} />
                        </button>
                        <button onClick={() => addToCart(prod)} className="bg-[#182618] hover:bg-[#86EFAC] text-[#86EFAC] hover:text-[#080A08] border border-[#283C28] px-2.5 sm:px-3 py-2 rounded-xl text-[10px] sm:text-xs font-bold transition-all active:scale-95 flex items-center gap-1">
                          <Plus size={13} /> Comprar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* VIDEO GALLERY TEASER */}
        {!loading && !error && videos.length > 0 && (
          <section className="pt-8 border-t border-[#1A221A]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <VideoIcon size={16} className="text-[#86EFAC]" />
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#86EFAC]">GALERIA</span>
                </div>
                <h2 className="text-2xl font-light text-white">Vídeos & Depoimentos</h2>
              </div>
              <button onClick={() => setVideosOpen(true)} className="text-xs text-[#86EFAC] hover:underline font-medium">Ver todos →</button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {videos.slice(0, 3).map(v => (
                <button key={v.id} onClick={() => setVideosOpen(true)} className="bg-[#0E120E] border border-[#1A221A] rounded-2xl overflow-hidden text-left hover:border-[#2E422E] transition-all group">
                  <div className="h-40 relative overflow-hidden bg-[#121812]">
                    <img src={v.thumbnail_url} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80" />
                    <div className="absolute inset-0 bg-[#080A08]/40 flex items-center justify-center">
                      <div className="w-12 h-12 bg-[#86EFAC]/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Play size={20} className="text-[#080A08] ml-0.5" />
                      </div>
                    </div>
                    <span className="absolute top-2 left-2 bg-[#080A08]/90 text-[9px] text-[#86EFAC] font-bold px-2 py-0.5 rounded border border-[#223022] uppercase">{v.category}</span>
                  </div>
                  <div className="p-4">
                    <h3 className="text-xs font-bold text-white line-clamp-1">{v.title}</h3>
                    <p className="text-[10px] text-gray-500 mt-1 line-clamp-2">{v.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[#1A221A] py-8 text-center text-xs text-gray-500 bg-[#0B0F0B] mt-12">
        <div className="max-w-[1400px] mx-auto px-6 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <img src="/images/Logo_AYA_Cosmetico.jpg" alt="AYA" className="h-8 w-8 rounded-full object-cover" />
            <span className="font-bold text-gray-300">AYA Cosméticos</span>
          </div>
          <p>Produtos profissionais para beleza, cuidado e bem-estar • Uberlândia, MG</p>
          <p className="text-[10px] text-gray-600">© {new Date().getFullYear()} AYA Cosméticos. Todos os direitos reservados.</p>
        </div>
      </footer>

      {/* CART DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex justify-end" onClick={() => setCartOpen(false)}>
          <aside className="w-full max-w-md bg-[#0B0F0B] border-l border-[#1A221A] h-full flex flex-col" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-[#1A221A]">
              <div className="flex items-center gap-2">
                <ShoppingBag size={18} className="text-[#86EFAC]" />
                <h2 className="text-lg font-bold text-white">Sua Sacola</h2>
                <span className="text-xs text-gray-500">({totalItens})</span>
              </div>
              <button onClick={() => setCartOpen(false)} className="text-gray-500 hover:text-white"><X size={20} /></button>
            </div>

            {carrinho.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 text-gray-500">
                <ShoppingBag size={32} />
                <p className="text-sm">Sua sacola está vazia</p>
                <button onClick={() => setCartOpen(false)} className="text-xs text-[#86EFAC] hover:underline">Explorar produtos</button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {carrinho.map(item => (
                    <div key={item.product.id} className="flex gap-3 pb-4 border-b border-[#1A221A]">
                      <img src={item.product.image_path} alt="" className="w-16 h-16 object-cover rounded-lg" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white line-clamp-1">{item.product.name}</p>
                        <p className="text-[10px] text-gray-500 mt-0.5">{formatPrice(Number(item.product.price))}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={() => updateQty(item.product.id, -1)} className="w-6 h-6 rounded-full bg-[#121812] border border-[#223022] text-gray-400 flex items-center justify-center hover:text-white"><Minus size={11} /></button>
                          <span className="text-xs text-white font-mono w-6 text-center">{item.quantidade}</span>
                          <button onClick={() => updateQty(item.product.id, 1)} className="w-6 h-6 rounded-full bg-[#121812] border border-[#223022] text-gray-400 flex items-center justify-center hover:text-white"><Plus size={11} /></button>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-white font-bold whitespace-nowrap">{formatPrice(Number(item.product.price) * item.quantidade)}</span>
                    </div>
                  ))}
                </div>
                <div className="p-6 border-t border-[#1A221A] space-y-3">
                  <div className="flex justify-between text-xs"><span className="text-gray-400">Subtotal</span><span className="text-white font-mono">{formatPrice(subtotal)}</span></div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400 flex items-center gap-1"><Truck size={12} /> Frete</span>
                    <span className={`font-mono ${frete === 0 ? 'text-[#86EFAC]' : 'text-white'}`}>{frete === 0 ? 'Grátis' : formatPrice(frete)}</span>
                  </div>
                  {subtotal < 300 && subtotal > 0 && <p className="text-[10px] text-gray-500">Adicione mais {formatPrice(300 - subtotal)} para frete grátis</p>}
                  <div className="flex justify-between items-baseline pt-2 border-t border-[#1A221A]">
                    <span className="text-sm font-bold text-gray-300">Total</span>
                    <span className="text-2xl font-black font-mono text-[#86EFAC]">{formatPrice(totalGeral)}</span>
                  </div>
                  <button onClick={() => { setCartOpen(false); setCheckoutOpen(true); }} className="w-full bg-[#86EFAC] hover:bg-[#6EE7B7] text-[#080A08] font-black py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-950/50 hover:scale-[1.01]">
                    Finalizar Compra
                  </button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {/* CHECKOUT MODAL */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setCheckoutOpen(false)}>
          <div className="bg-[#0B0F0B] border border-[#1A221A] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            {checkoutSuccess ? (
              <div className="p-12 text-center space-y-4">
                <div className="w-16 h-16 bg-[#86EFAC]/10 rounded-full flex items-center justify-center mx-auto">
                  <Check size={32} className="text-[#86EFAC]" />
                </div>
                <h2 className="text-xl font-bold text-white">Pedido Enviado!</h2>
                <p className="text-xs text-gray-400">Seu pedido foi registrado com sucesso. Você receberá a confirmação em breve.</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between p-6 border-b border-[#1A221A]">
                  <h2 className="text-lg font-bold text-white">Finalizar Compra</h2>
                  <button onClick={() => setCheckoutOpen(false)} className="text-gray-500 hover:text-white"><X size={20} /></button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="bg-[#0E120E] border border-[#1A221A] rounded-xl p-4 space-y-2">
                    {carrinho.map(i => (
                      <div key={i.product.id} className="flex justify-between text-xs">
                        <span className="text-gray-300">{i.quantidade}x {i.product.name}</span>
                        <span className="text-white font-mono">{formatPrice(Number(i.product.price) * i.quantidade)}</span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-[#1A221A] flex justify-between text-xs">
                      <span className="text-gray-400">Subtotal</span><span className="text-white font-mono">{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-400">Frete</span><span className={`font-mono ${frete === 0 ? 'text-[#86EFAC]' : 'text-white'}`}>{frete === 0 ? 'Grátis' : formatPrice(frete)}</span>
                    </div>
                    <div className="pt-2 border-t border-[#1A221A] flex justify-between items-baseline">
                      <span className="text-sm font-bold text-gray-300">Total</span>
                      <span className="text-xl font-black font-mono text-[#86EFAC]">{formatPrice(totalGeral)}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <input value={checkoutForm.name} onChange={e => setCheckoutForm(f => ({ ...f, name: e.target.value }))} placeholder="Nome completo *"
                      className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
                    <div className="grid grid-cols-2 gap-3">
                      <input value={checkoutForm.email} onChange={e => setCheckoutForm(f => ({ ...f, email: e.target.value }))} placeholder="E-mail"
                        className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
                      <input value={checkoutForm.phone} onChange={e => setCheckoutForm(f => ({ ...f, phone: e.target.value }))} placeholder="Telefone"
                        className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
                    </div>
                    <input value={checkoutForm.address} onChange={e => setCheckoutForm(f => ({ ...f, address: e.target.value }))} placeholder="Endereço de entrega *"
                      className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
                    <div className="grid grid-cols-2 gap-3">
                      <input value={checkoutForm.city} onChange={e => setCheckoutForm(f => ({ ...f, city: e.target.value }))} placeholder="Cidade"
                        className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
                      <input value={checkoutForm.zip} onChange={e => setCheckoutForm(f => ({ ...f, zip: e.target.value }))} placeholder="CEP"
                        className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
                    </div>
                  </div>

                  {checkoutError && <p className="text-xs text-red-400">{checkoutError}</p>}

                  <button onClick={handleCheckout} disabled={checkoutSubmitting}
                    className="w-full bg-[#86EFAC] hover:bg-[#6EE7B7] text-[#080A08] font-black py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-950/50 disabled:opacity-50">
                    {checkoutSubmitting ? 'Processando...' : `Confirmar Pedido — ${formatPrice(totalGeral)}`}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* PRODUCT DETAIL MODAL */}
      {detailProduct && (
        <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setDetailProduct(null)}>
          <div className="bg-[#0B0F0B] border border-[#1A221A] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="relative h-64 sm:h-80 overflow-hidden bg-[#121812]">
              <img src={detailProduct.image_path} alt={detailProduct.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F0B] to-transparent"></div>
              <button onClick={() => setDetailProduct(null)} className="absolute top-4 right-4 w-9 h-9 bg-[#080A08]/80 backdrop-blur-md rounded-full flex items-center justify-center text-gray-400 hover:text-white border border-[#223022]">
                <X size={18} />
              </button>
              <div className="absolute bottom-4 left-4 flex gap-2">
                <span className="bg-[#080A08]/90 backdrop-blur-md text-[10px] text-[#86EFAC] font-bold px-3 py-1 rounded-lg border border-[#223022]">{detailProduct.category}</span>
                {detailProduct.size && <span className="bg-[#080A08]/90 backdrop-blur-md text-[10px] text-gray-300 font-mono px-2.5 py-1 rounded-lg border border-[#223022]">{detailProduct.size}</span>}
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-xl font-bold text-white leading-tight">{detailProduct.name}</h2>
                <span className="text-2xl font-black text-[#86EFAC] font-mono whitespace-nowrap">{formatPrice(Number(detailProduct.price))}</span>
              </div>
              {(() => {
                const avg = avgRating(detailProduct.id);
                const prodReviews = reviewsForProduct(detailProduct.id);
                return avg !== null ? (
                  <div className="flex items-center gap-2">
                    <div className="flex gap-0.5">{[1,2,3,4,5].map(n => <Star key={n} size={14} className={n <= Math.round(avg) ? 'text-[#86EFAC] fill-[#86EFAC]' : 'text-gray-600'} />)}</div>
                    <span className="text-xs text-gray-500">{avg.toFixed(1)} • {prodReviews.length} avaliaç{prodReviews.length === 1 ? 'ão' : 'ões'}</span>
                  </div>
                ) : <span className="text-xs text-gray-600">Ainda sem avaliações</span>;
              })()}
              <p className="text-sm text-gray-400 leading-relaxed">{detailProduct.description}</p>

              {/* Reviews for this product */}
              {reviewsForProduct(detailProduct.id).length > 0 && (
                <div className="space-y-2 pt-4 border-t border-[#1A221A]">
                  <h3 className="text-xs font-bold text-white">Avaliações</h3>
                  {reviewsForProduct(detailProduct.id).map(r => (
                    <div key={r.id} className="bg-[#0E120E] border border-[#1A221A] rounded-xl p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{r.author_name}</span>
                        <div className="flex gap-0.5">{[1,2,3,4,5].map(n => <Star key={n} size={9} className={n <= r.rating ? 'text-[#86EFAC] fill-[#86EFAC]' : 'text-gray-600'} />)}</div>
                      </div>
                      <p className="text-xs text-gray-400">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button onClick={() => openReviewForm(detailProduct.id)}
                  className="flex-1 bg-[#182618] hover:bg-[#1C2A1C] text-[#86EFAC] border border-[#283C28] py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2">
                  <MessageSquare size={14} /> Avaliar
                </button>
                <button onClick={() => { addToCart(detailProduct); setDetailProduct(null); }}
                  className="flex-1 bg-[#86EFAC] hover:bg-[#6EE7B7] text-[#080A08] font-black py-3 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2">
                  <Plus size={14} /> Adicionar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVIEWS MODAL */}
      {reviewsOpen && (
        <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => { setReviewsOpen(false); setReviewFormOpen(false); }}>
          <div className="bg-[#0B0F0B] border border-[#1A221A] rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-[#1A221A] sticky top-0 bg-[#0B0F0B] z-10">
              <div className="flex items-center gap-2">
                <Star size={18} className="text-[#86EFAC]" />
                <h2 className="text-lg font-bold text-white">Avaliações dos Clientes</h2>
              </div>
              <button onClick={() => { setReviewsOpen(false); setReviewFormOpen(false); }} className="text-gray-500 hover:text-white"><X size={20} /></button>
            </div>

            {reviewFormOpen ? (
              <div className="p-6 space-y-4">
                <h3 className="text-sm font-bold text-white">Compartilhe sua experiência</h3>
                {reviewSuccess ? (
                  <div className="text-center py-8 space-y-3">
                    <Check size={28} className="text-[#86EFAC] mx-auto" />
                    <p className="text-sm text-gray-300">Avaliação enviada com sucesso!</p>
                  </div>
                ) : (
                  <>
                    <select value={reviewForm.product_id} onChange={e => setReviewForm(f => ({ ...f, product_id: e.target.value }))}
                      className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-[#86EFAC]">
                      <option value="">Selecione um produto</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <input value={reviewForm.author_name} onChange={e => setReviewForm(f => ({ ...f, author_name: e.target.value }))} placeholder="Seu nome"
                      className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">Nota:</span>
                      {[1,2,3,4,5].map(n => (
                        <button key={n} onClick={() => setReviewForm(f => ({ ...f, rating: n }))}>
                          <Star size={20} className={n <= reviewForm.rating ? 'text-[#86EFAC] fill-[#86EFAC]' : 'text-gray-600'} />
                        </button>
                      ))}
                    </div>
                    <textarea value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} placeholder="Conte sobre sua experiência com o produto..." rows={4}
                      className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC] resize-none" />
                    <button onClick={handleReviewSubmit} disabled={submittingReview}
                      className="w-full bg-[#86EFAC] hover:bg-[#6EE7B7] text-[#080A08] font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50">
                      {submittingReview ? 'Enviando...' : 'Enviar Avaliação'}
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="p-6 space-y-4">
                <button onClick={() => { setReviewForm({ author_name: '', rating: 5, comment: '', product_id: '' }); setReviewFormOpen(true); }}
                  className="w-full bg-[#182618] hover:bg-[#1C2A1C] text-[#86EFAC] border border-[#283C28] py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2">
                  <Plus size={14} /> Escrever Avaliação
                </button>
                {reviews.length === 0 ? (
                  <p className="text-center text-gray-500 text-sm py-8">Ainda não há avaliações. Seja o primeiro!</p>
                ) : (
                  reviews.map(r => {
                    const product = products.find(p => p.id === r.product_id);
                    return (
                      <div key={r.id} className="bg-[#0E120E] border border-[#1A221A] rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-white">{r.author_name}</span>
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(n => <Star key={n} size={10} className={n <= r.rating ? 'text-[#86EFAC] fill-[#86EFAC]' : 'text-gray-600'} />)}
                          </div>
                        </div>
                        {product && <span className="text-[10px] text-[#86EFAC] font-mono">{product.name}</span>}
                        <p className="text-xs text-gray-400 leading-relaxed">{r.comment}</p>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIDEO GALLERY MODAL */}
      {videosOpen && (
        <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setVideosOpen(false)}>
          <div className="bg-[#0B0F0B] border border-[#1A221A] rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-[#1A221A] sticky top-0 bg-[#0B0F0B] z-10">
              <div className="flex items-center gap-2">
                <VideoIcon size={18} className="text-[#86EFAC]" />
                <h2 className="text-lg font-bold text-white">Galeria de Vídeos</h2>
              </div>
              <button onClick={() => setVideosOpen(false)} className="text-gray-500 hover:text-white"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-4">
              {videos.map(v => <VideoCard key={v.id} video={v} />)}
              {videos.length === 0 && <p className="text-center text-gray-500 text-sm py-8">Nenhum vídeo disponível.</p>}
            </div>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editModal && (
        <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setEditModal(null)}>
          <div className="bg-[#0B0F0B] border border-[#1A221A] rounded-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-[#1A221A]">
              <div className="flex items-center gap-2">
                <Pencil size={16} className="text-[#86EFAC]" />
                <h2 className="text-sm font-bold text-white">Editar Produto</h2>
              </div>
              <button onClick={() => setEditModal(null)} className="text-gray-500 hover:text-white"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              {editSuccess ? (
                <div className="text-center py-8 space-y-3">
                  <Check size={28} className="text-[#86EFAC] mx-auto" />
                  <p className="text-sm text-gray-300">Produto atualizado!</p>
                </div>
              ) : (
                <>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-mono block mb-1.5">Nome</label>
                    <input value={editModal.name} onChange={e => setEditModal(d => d ? { ...d, name: e.target.value } : d)}
                      className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#86EFAC]" />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-mono block mb-1.5">Descrição</label>
                    <textarea value={editModal.description} onChange={e => setEditModal(d => d ? { ...d, description: e.target.value } : d)} rows={3}
                      className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#86EFAC] resize-none" />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-mono block mb-1.5">Preço (R$)</label>
                    <input type="number" step="0.01" value={editModal.price} onChange={e => setEditModal(d => d ? { ...d, price: e.target.value } : d)}
                      className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#86EFAC]" />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-500 uppercase font-mono block mb-1.5">URL da Imagem</label>
                    <input value={editModal.image_path} onChange={e => setEditModal(d => d ? { ...d, image_path: e.target.value } : d)}
                      className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-[#86EFAC]" />
                  </div>
                  {editModal.image_path && <img src={editModal.image_path} alt="Preview" className="w-full h-32 object-cover rounded-lg" />}
                  <button onClick={handleProductEdit} disabled={editSaving}
                    className="w-full bg-[#86EFAC] hover:bg-[#6EE7B7] text-[#080A08] font-black py-3 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50">
                    {editSaving ? 'Salvando...' : 'Salvar Alterações'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================================================
// VIDEO CARD COMPONENT
// =====================================================================
function VideoCard({ video }: { video: VideoType }) {
  const [playing, setPlaying] = useState(false);
  const embedUrl = video.video_url.includes('youtube.com/embed')
    ? video.video_url
    : video.video_url.replace('watch?v=', 'embed/');

  if (playing) {
    return (
      <div className="space-y-2">
        <div className="aspect-video rounded-xl overflow-hidden bg-black">
          <iframe src={`${embedUrl}?autoplay=1`} title={video.title} className="w-full h-full" allowFullScreen allow="autoplay; encrypted-media" />
        </div>
        <div>
          <span className="text-[10px] text-[#86EFAC] font-bold uppercase">{video.category}</span>
          <h3 className="text-sm font-bold text-white">{video.title}</h3>
          <p className="text-xs text-gray-400 mt-1">{video.description}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button onClick={() => setPlaying(true)} className="w-full aspect-video rounded-xl overflow-hidden relative bg-[#121812] group">
        <img src={video.thumbnail_url} alt={video.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
        <div className="absolute inset-0 bg-[#080A08]/30 flex items-center justify-center">
          <div className="w-14 h-14 bg-[#86EFAC]/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
            <Play size={24} className="text-[#080A08] ml-1" />
          </div>
        </div>
        <span className="absolute top-2 left-2 bg-[#080A08]/90 text-[9px] text-[#86EFAC] font-bold px-2 py-0.5 rounded border border-[#223022] uppercase">{video.category}</span>
      </button>
      <div>
        <h3 className="text-sm font-bold text-white">{video.title}</h3>
        <p className="text-xs text-gray-400 mt-1">{video.description}</p>
      </div>
    </div>
  );
}

// =====================================================================
// DASHBOARD VIEW (admin)
// =====================================================================
function DashboardView({ onNavigateToStore }: { onNavigateToStore: () => void }) {
  const { products, reviews, videos, orders, loading, error, refresh } = useStorefrontData(FALLBACK_TENANT_ID);
  const [activeTab, setActiveTab] = useState<'visao-geral' | 'pedidos' | 'catalogo' | 'videos'>('visao-geral');
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoForm, setVideoForm] = useState({ title: '', description: '', video_url: '', thumbnail_url: '', category: 'Depoimento' });
  const [videoSaving, setVideoSaving] = useState(false);

  const totalVendas = orders.reduce((acc, o) => acc + Number(o.total), 0);
  const formatPrice = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const handleAddVideo = async () => {
    if (!videoForm.title.trim() || !videoForm.video_url.trim()) return;
    setVideoSaving(true);
    await supabase.from('videos').insert({ ...videoForm, tenant_id: FALLBACK_TENANT_ID, active: true, sort_order: videos.length + 1 });
    setVideoSaving(false);
    setVideoModalOpen(false);
    setVideoForm({ title: '', description: '', video_url: '', thumbnail_url: '', category: 'Depoimento' });
    refresh();
  };

  const handleDeleteVideo = async (id: string) => {
    await supabase.from('videos').delete().eq('id', id);
    refresh();
  };

  const handleDeleteReview = async (id: string) => {
    await supabase.from('reviews').delete().eq('id', id);
    refresh();
  };

  const updateOrderStatus = async (id: string, status: string) => {
    await supabase.from('orders').update({ status }).eq('id', id);
    refresh();
  };

  return (
    <div className="w-full min-h-screen flex bg-[#080A08] text-gray-100 font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 bg-[#0E120E] border-r border-[#1C261C] flex flex-col justify-between p-4 min-h-screen shrink-0 hidden md:flex">
        <div className="space-y-6">
          <div className="flex items-center space-x-3 px-2 pt-2 cursor-pointer" onClick={onNavigateToStore}>
            <img src="/images/Logo_AYA_Cosmetico.jpg" alt="AYA" className="w-10 h-10 rounded-full object-cover" />
            <div>
              <span className="font-bold text-lg text-white tracking-wide block leading-none">AYA</span>
              <span className="text-[9px] tracking-[0.2em] uppercase text-[#86EFAC] font-mono">COSMÉTICOS</span>
            </div>
          </div>

          <div className="bg-[#141A14] border border-[#222E22] rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-6 h-6 bg-[#222E22] rounded-md flex items-center justify-center text-xs text-[#86EFAC] font-bold">A</div>
              <div><p className="text-xs font-semibold text-white leading-tight">Aya Cosméticos</p><p className="text-[10px] text-gray-400">Uberlândia, MG</p></div>
            </div>
          </div>

          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 font-mono">PAINEL</p>
            {[
              { key: 'visao-geral', label: 'Visão geral', icon: '📊' },
              { key: 'pedidos', label: 'Pedidos', icon: '📦', badge: orders.length },
              { key: 'catalogo', label: 'Catálogo', icon: '🏷️', badge: products.length },
              { key: 'videos', label: 'Vídeos & Reviews', icon: '🎬', badge: videos.length + reviews.length },
            ].map(item => (
              <button key={item.key} onClick={() => setActiveTab(item.key as typeof activeTab)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${activeTab === item.key ? 'bg-[#182418] text-[#86EFAC] border border-[#273827]' : 'text-gray-400 hover:bg-[#141A14] hover:text-white'}`}>
                <span className="flex items-center space-x-3"><span>{item.icon}</span><span>{item.label}</span></span>
                {item.badge !== undefined && <span className="bg-[#86EFAC] text-[#080A08] text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono">{item.badge}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="pt-4 border-t border-[#1C261C]">
          <button onClick={onNavigateToStore} className="w-full bg-[#141A14] hover:bg-[#1C261C] text-xs text-[#86EFAC] border border-[#222E22] py-2.5 rounded-xl transition-all">← Ver Loja</button>
        </div>
      </aside>

      {/* MAIN PANEL */}
      <div className="flex-1 flex flex-col bg-[#080A08] overflow-x-hidden">
        <header className="h-16 border-b border-[#1C261C] px-6 sm:px-8 flex items-center justify-between bg-[#0E120E]/60 backdrop-blur-md">
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <span>Painel</span><span>›</span><span className="text-[#86EFAC] font-medium capitalize">{activeTab.replace('-', ' ')}</span>
          </div>
          <button onClick={onNavigateToStore} className="md:hidden bg-[#86EFAC] text-[#080A08] px-4 py-2 rounded-xl text-xs font-bold">← Loja</button>
        </header>

        <main className="p-6 sm:p-8 overflow-y-auto space-y-8 flex-1">
          {loading && <div className="text-center py-20 text-gray-500 text-sm">Carregando...</div>}
          {error && <div className="text-red-400 text-sm">Erro: {error}</div>}

          {!loading && !error && activeTab === 'visao-geral' && (
            <div className="space-y-8">
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <span className="w-2 h-2 rounded-full bg-[#86EFAC] animate-pulse"></span>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#86EFAC]">OPERAÇÃO ATIVA</span>
                </div>
                <h1 className="text-3xl font-light text-white tracking-wide">Gestão AYA</h1>
                <p className="text-xs text-gray-400 mt-1">{orders.length} pedidos • {products.length} produtos ativos • {reviews.length} avaliações</p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Vendas totais', value: formatPrice(totalVendas), icon: '💰' },
                  { label: 'Pedidos', value: String(orders.length), icon: '📦' },
                  { label: 'Produtos ativos', value: String(products.length), icon: '🏷️' },
                  { label: 'Avaliações', value: String(reviews.length), icon: '⭐' },
                ].map(m => (
                  <div key={m.label} className="bg-[#0E120E] border border-[#1C261C] rounded-2xl p-4 sm:p-5">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs text-gray-400">{m.label}</span>
                      <div className="w-7 h-7 bg-[#182418] border border-[#273827] rounded-lg flex items-center justify-center text-[#86EFAC]">{m.icon}</div>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-white font-mono tracking-tight">{m.value}</p>
                  </div>
                ))}
              </div>

              {/* RECENT ORDERS */}
              <div className="bg-[#0E120E] border border-[#1C261C] rounded-2xl p-6">
                <h2 className="text-sm font-semibold text-white mb-4">Pedidos Recentes</h2>
                <div className="space-y-3">
                  {orders.slice(0, 5).map(o => (
                    <div key={o.id} className="flex items-center justify-between bg-[#141A14] border border-[#222E22] p-3 rounded-xl">
                      <div>
                        <p className="text-xs font-mono text-[#86EFAC] font-bold">#{o.id.slice(0, 8)}</p>
                        <p className="text-[10px] text-gray-400">{o.customer_name || 'Cliente'} • {o.items_description.slice(0, 60)}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-white font-bold">{formatPrice(Number(o.total))}</span>
                        <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${o.status === 'paid' ? 'bg-[#182418] text-[#86EFAC] border border-[#273827]' : 'bg-[#2A2418] text-yellow-400 border border-[#3D3522]'}`}>{o.status}</span>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && <p className="text-xs text-gray-500 text-center py-4">Nenhum pedido ainda. Os pedidos da loja aparecerão aqui automaticamente.</p>}
                </div>
              </div>
            </div>
          )}

          {!loading && !error && activeTab === 'pedidos' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white">Pedidos ({orders.length})</h1>
                <p className="text-xs text-gray-400">Sincronizado automaticamente com a loja.</p>
              </div>
              <div className="bg-[#0E120E] border border-[#1C261C] rounded-2xl p-4 sm:p-6 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-gray-500 uppercase border-b border-[#1C261C] font-mono">
                    <tr><th className="pb-3">Código</th><th className="pb-3">Cliente</th><th className="pb-3 hidden sm:table-cell">Itens</th><th className="pb-3">Total</th><th className="pb-3">Status</th><th className="pb-3">Ação</th></tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C261C] text-gray-300">
                    {orders.map(o => (
                      <tr key={o.id}>
                        <td className="py-3.5 font-mono text-[#86EFAC] font-bold">#{o.id.slice(0, 8)}</td>
                        <td className="font-medium text-white">{o.customer_name || '—'}</td>
                        <td className="max-w-xs truncate hidden sm:table-cell">{o.items_description}</td>
                        <td className="font-bold text-white font-mono">{formatPrice(Number(o.total))}</td>
                        <td><span className={`font-mono uppercase px-2 py-1 rounded text-[10px] ${o.status === 'paid' ? 'bg-[#182418] text-[#86EFAC] border border-[#273827]' : 'bg-[#2A2418] text-yellow-400 border border-[#3D3522]'}`}>{o.status}</span></td>
                        <td>
                          <button onClick={() => updateOrderStatus(o.id, o.status === 'pending' ? 'paid' : 'pending')}
                            className="text-[10px] text-[#86EFAC] hover:underline font-medium">
                            {o.status === 'pending' ? 'Marcar pago' : 'Reverter'}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && <tr><td colSpan={6} className="text-center text-gray-500 py-6">Nenhum pedido. Os pedidos aparecerão aqui quando clientes finalizarem compras na loja.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!loading && !error && activeTab === 'catalogo' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white">Catálogo ({products.length})</h1>
                <p className="text-xs text-gray-400">Edição rápida disponível na loja com o botão de lápis ativo.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {products.map(p => (
                  <div key={p.id} className="bg-[#0E120E] border border-[#1C261C] rounded-xl p-4 flex gap-3">
                    <img src={p.image_path} alt="" className="w-16 h-16 object-cover rounded-lg shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white truncate">{p.name}</p>
                      <p className="text-[10px] text-gray-500 mt-0.5">{p.category} • {p.size}</p>
                      <p className="text-sm font-mono text-[#86EFAC] font-bold mt-1">{formatPrice(Number(p.price))}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && !error && activeTab === 'videos' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-white">Vídeos & Avaliações</h1>
                  <p className="text-xs text-gray-400">Gerencie conteúdo multimídia e depoimentos.</p>
                </div>
                <button onClick={() => setVideoModalOpen(true)} className="bg-[#86EFAC] text-[#080A08] text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-[#6EE7B7] transition-all flex items-center gap-2">
                  <Plus size={14} /> Novo Vídeo
                </button>
              </div>

              {/* VIDEOS */}
              <div className="space-y-3">
                <h2 className="text-sm font-bold text-white">Vídeos ({videos.length})</h2>
                {videos.map(v => (
                  <div key={v.id} className="bg-[#0E120E] border border-[#1C261C] rounded-xl p-4 flex items-center gap-4">
                    <img src={v.thumbnail_url} alt="" className="w-20 h-14 object-cover rounded-lg shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] text-[#86EFAC] font-bold uppercase">{v.category}</span>
                      </div>
                      <p className="text-xs font-bold text-white truncate">{v.title}</p>
                      <p className="text-[10px] text-gray-500 truncate">{v.description}</p>
                    </div>
                    <button onClick={() => handleDeleteVideo(v.id)} className="text-gray-500 hover:text-red-400 text-xs shrink-0">Excluir</button>
                  </div>
                ))}
                {videos.length === 0 && <p className="text-xs text-gray-500 text-center py-4">Nenhum vídeo.</p>}
              </div>

              {/* REVIEWS */}
              <div className="space-y-3">
                <h2 className="text-sm font-bold text-white">Avaliações ({reviews.length})</h2>
                {reviews.map(r => {
                  const product = products.find(p => p.id === r.product_id);
                  return (
                    <div key={r.id} className="bg-[#0E120E] border border-[#1C261C] rounded-xl p-4 flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{r.author_name}</span>
                          <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(n => <Star key={n} size={9} className={n <= r.rating ? 'text-[#86EFAC] fill-[#86EFAC]' : 'text-gray-600'} />)}
                          </div>
                        </div>
                        {product && <span className="text-[10px] text-[#86EFAC] font-mono">{product.name}</span>}
                        <p className="text-xs text-gray-400 mt-1">{r.comment}</p>
                      </div>
                      <button onClick={() => handleDeleteReview(r.id)} className="text-gray-500 hover:text-red-400 text-xs shrink-0">Excluir</button>
                    </div>
                  );
                })}
                {reviews.length === 0 && <p className="text-xs text-gray-500 text-center py-4">Nenhuma avaliação.</p>}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ADD VIDEO MODAL */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setVideoModalOpen(false)}>
          <div className="bg-[#0B0F0B] border border-[#1A221A] rounded-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-[#1A221A]">
              <h2 className="text-sm font-bold text-white">Adicionar Vídeo</h2>
              <button onClick={() => setVideoModalOpen(false)} className="text-gray-500 hover:text-white"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-3">
              <input value={videoForm.title} onChange={e => setVideoForm(f => ({ ...f, title: e.target.value }))} placeholder="Título"
                className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
              <input value={videoForm.description} onChange={e => setVideoForm(f => ({ ...f, description: e.target.value }))} placeholder="Descrição"
                className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
              <input value={videoForm.video_url} onChange={e => setVideoForm(f => ({ ...f, video_url: e.target.value }))} placeholder="URL do YouTube (embed)"
                className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white font-mono placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
              <input value={videoForm.thumbnail_url} onChange={e => setVideoForm(f => ({ ...f, thumbnail_url: e.target.value }))} placeholder="URL da imagem de capa"
                className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white font-mono placeholder-gray-500 focus:outline-none focus:border-[#86EFAC]" />
              <select value={videoForm.category} onChange={e => setVideoForm(f => ({ ...f, category: e.target.value }))}
                className="w-full bg-[#121812] border border-[#223022] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#86EFAC]">
                <option value="Depoimento">Depoimento</option>
                <option value="IA">IA</option>
                <option value="Institucional">Institucional</option>
              </select>
              <button onClick={handleAddVideo} disabled={videoSaving}
                className="w-full bg-[#86EFAC] hover:bg-[#6EE7B7] text-[#080A08] font-black py-3 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50">
                {videoSaving ? 'Salvando...' : 'Adicionar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
