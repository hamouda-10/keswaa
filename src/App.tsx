import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CampaignSection } from './components/CampaignSection';
import { DropSection } from './components/DropSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { IntroOverlay } from './components/IntroOverlay';
import { Navbar } from './components/Navbar';
import { OrdersModal } from './components/OrdersModal';
import { ProductModal } from './components/ProductModal';
import { RunwaySection } from './components/RunwaySection';
import { SearchOverlay } from './components/SearchOverlay';
import { ShopSection } from './components/ShopSection';
import { type CartItem, type Product, type SavedOrder } from './data/catalog';

const CART_KEY = 'kiswa_cart_v1';
const ORDERS_KEY = 'kiswa_orders_v1';

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export default function App() {
  const [introDone, setIntroDone] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [navScrolled, setNavScrolled] = useState(false);
  const [runwayInView, setRunwayInView] = useState(false);

  // Store state
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState<SavedOrder[]>(() => {
    try {
      const raw = localStorage.getItem(ORDERS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [promoCode, setPromoCode] = useState<string | null>(null);

  // Modals / Drawers
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const anyOverlayOpen =
    Boolean(activeProduct) || searchOpen || cartOpen || checkoutOpen || ordersOpen;
  const overlayRef = useRef(anyOverlayOpen);
  overlayRef.current = anyOverlayOpen;

  // Refs for scroll-linked choreography
  const heroHeadlineRef = useRef<HTMLHeadingElement>(null);
  const heroLine1Ref = useRef<HTMLSpanElement>(null);
  const heroLine2Ref = useRef<HTMLSpanElement>(null);
  const runwaySectionRef = useRef<HTMLElement>(null);
  const dropSectionRef = useRef<HTMLElement>(null);
  const dropTrackRef = useRef<HTMLDivElement>(null);
  const dropFillRef = useRef<HTMLDivElement>(null);
  const campaignSectionRef = useRef<HTMLElement>(null);
  const campaignLine1Ref = useRef<HTMLSpanElement>(null);
  const campaignLine2Ref = useRef<HTMLSpanElement>(null);
  const shopSectionRef = useRef<HTMLElement>(null);

  const introDoneRef = useRef(introDone);
  introDoneRef.current = introDone;
  const trackMaxRef = useRef(0);
  const tweenIdRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Persist cart & orders
  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  // Body scroll lock when overlay is open
  useEffect(() => {
    document.body.style.overflow = anyOverlayOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [anyOverlayOpen]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const addToCart = useCallback(
    (product: Product, size: string, qty = 1) => {
      const key = `${product.id}::${size}`;
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
          return next;
        }
        return [...prev, { key, productId: product.id, size, quantity: qty }];
      });
      showToast(`تمت إضافة "${product.name}" (${size}) إلى السلة`);
    },
    [showToast]
  );

  const handleAddLook = useCallback(
    (items: Array<{ product: Product; size: string }>) => {
      setCart((prev) => {
        const next = [...prev];
        items.forEach(({ product, size }) => {
          const key = `${product.id}::${size}`;
          const idx = next.findIndex((i) => i.key === key);
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
          } else {
            next.push({ key, productId: product.id, size, quantity: 1 });
          }
        });
        return next;
      });
      showToast('تمت إضافة الإطلالة الكاملة إلى السلة');
      setCartOpen(true);
    },
    [showToast]
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeCartItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const handleCompleteOrder = useCallback((order: SavedOrder) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setPromoCode(null);
  }, []);

  // Measure layout dimensions (--cw & Drop 01 pinned height)
  const measureLayout = useCallback(() => {
    const cw = document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--cw', `${cw}px`);

    const isDesktop = window.innerWidth >= 960 && window.innerHeight >= 580;
    const dropEl = dropSectionRef.current;
    const trackEl = dropTrackRef.current;

    if (dropEl && trackEl) {
      if (isDesktop) {
        const containerW = Math.min(cw, 1440) - 96; // px-12 on both sides
        const max = Math.max(0, trackEl.scrollWidth - containerW);
        trackMaxRef.current = max;
        dropEl.style.height = `${window.innerHeight + max}px`;
      } else {
        trackMaxRef.current = 0;
        dropEl.style.height = '';
        trackEl.style.transform = '';
      }
    }
  }, []);

  // Main scroll-driven update loop
  const updateScrollEffects = useCallback(() => {
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const w = document.documentElement.clientWidth;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.innerWidth >= 960 && vh >= 580;

    setNavScrolled(sy > 8);

    // Runway autoplay visibility check
    if (runwaySectionRef.current) {
      const r = runwaySectionRef.current.getBoundingClientRect();
      setRunwayInView(r.top < vh * 0.6 && r.bottom > vh * 0.4);
    }

    // Drop 01 pinned horizontal scrub (desktop)
    const dropEl = dropSectionRef.current;
    const trackEl = dropTrackRef.current;
    const fillEl = dropFillRef.current;
    if (isDesktop && dropEl && trackEl && trackMaxRef.current > 0) {
      const max = trackMaxRef.current;
      const p = clamp((sy - dropEl.offsetTop) / max, 0, 1);
      trackEl.style.transform = `translate3d(${-p * max}px, 0, 0)`;
      if (fillEl) {
        fillEl.style.transform = `scaleX(${0.375 + 0.625 * p})`;
      }
    }

    // Split headlines on scroll (only after intro finishes)
    if (!introDoneRef.current || reduceMotion) return;

    const pHero = clamp(sy / vh, 0, 1);
    if (heroHeadlineRef.current) {
      heroHeadlineRef.current.style.transform = `translate3d(0, ${-0.4 * pHero * vh}px, 0)`;
    }
    if (heroLine1Ref.current) {
      heroLine1Ref.current.style.transform = `translate3d(${pHero * 0.14 * w}px, 0, 0)`;
    }
    if (heroLine2Ref.current) {
      heroLine2Ref.current.style.transform = `translate3d(${-pHero * 0.14 * w}px, 0, 0)`;
    }

    // Campaign split headline meeting on scroll
    if (campaignSectionRef.current && campaignLine1Ref.current && campaignLine2Ref.current) {
      const rect = campaignSectionRef.current.getBoundingClientRect();
      const q = easeOutCubic(clamp((vh - rect.top) / (0.85 * vh), 0, 1));
      const shift = (1 - q) * 0.15 * w;
      const op = 0.18 + 0.82 * q;
      campaignLine1Ref.current.style.transform = `translate3d(${shift}px, 0, 0)`;
      campaignLine1Ref.current.style.opacity = String(op);
      campaignLine2Ref.current.style.transform = `translate3d(${-shift}px, 0, 0)`;
      campaignLine2Ref.current.style.opacity = String(op);
    }
  }, []);

  // Smooth free wheel scrolling + resize binding
  useEffect(() => {
    measureLayout();
    updateScrollEffects();

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cur = window.scrollY;
    let target = window.scrollY;
    let rafId: number | null = null;
    let lastTs = 0;

    const stepWheel = (ts: number) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      cur += (target - cur) * (1 - Math.exp(-6.3 * dt));
      if (Math.abs(target - cur) < 0.4) {
        cur = target;
        window.scrollTo(0, cur);
        updateScrollEffects();
        rafId = null;
        lastTs = 0;
        return;
      }
      window.scrollTo(0, cur);
      updateScrollEffects();
      rafId = window.requestAnimationFrame(stepWheel);
    };

    const onWheel = (e: WheelEvent) => {
      if (reduceMotion || overlayRef.current) return;
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      // Allow nested horizontal containers inside Drop on mobile
      e.preventDefault();
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      else if (e.deltaMode === 2) dy *= window.innerHeight;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (tweenIdRef.current !== null) {
        window.cancelAnimationFrame(tweenIdRef.current);
        tweenIdRef.current = null;
        cur = target = window.scrollY;
      }
      target = clamp(target + dy, 0, maxScroll);
      if (rafId === null) {
        lastTs = 0;
        rafId = window.requestAnimationFrame(stepWheel);
      }
    };

    const onScroll = () => {
      if (rafId === null && tweenIdRef.current === null) {
        cur = target = window.scrollY;
      }
      updateScrollEffects();
    };

    const onResize = () => {
      measureLayout();
      updateScrollEffects();
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    // Re-measure after fonts/images settle
    const settledTimer = window.setTimeout(() => {
      measureLayout();
      updateScrollEffects();
    }, 500);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(settledTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (tweenIdRef.current !== null) window.cancelAnimationFrame(tweenIdRef.current);
    };
  }, [measureLayout, updateScrollEffects]);

  // Trigger scroll effect recalc once intro finishes
  const handleIntroDone = useCallback(() => {
    setIntroDone(true);
    introDoneRef.current = true;
    measureLayout();
    updateScrollEffects();
  }, [measureLayout, updateScrollEffects]);

  // Smooth sine in-out section navigation (1150ms)
  const navigateTo = useCallback(
    (sectionId: string) => {
      const targetEl = document.getElementById(sectionId);
      if (!targetEl) return;
      const destY = Math.max(
        0,
        Math.min(
          targetEl.offsetTop,
          document.documentElement.scrollHeight - window.innerHeight
        )
      );
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion) {
        window.scrollTo(0, destY);
        updateScrollEffects();
        return;
      }
      if (tweenIdRef.current !== null) {
        window.cancelAnimationFrame(tweenIdRef.current);
      }
      const startY = window.scrollY;
      const dist = destY - startY;
      const dur = 1050;
      const t0 = performance.now();

      const tick = (now: number) => {
        const k = clamp((now - t0) / dur, 0, 1);
        const eased = -(Math.cos(Math.PI * k) - 1) / 2;
        window.scrollTo(0, startY + dist * eased);
        updateScrollEffects();
        if (k < 1) {
          tweenIdRef.current = window.requestAnimationFrame(tick);
        } else {
          tweenIdRef.current = null;
        }
      };
      tweenIdRef.current = window.requestAnimationFrame(tick);
    },
    [updateScrollEffects]
  );

  const totalCartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#ECEAE7] text-[#151919]">
      {/* Intro split-shutter overlay */}
      {!introDone && <IntroOverlay onDone={handleIntroDone} />}

      {/* Fixed solid navigation */}
      <Navbar
        scrolled={navScrolled}
        cartCount={totalCartCount}
        onNavigate={navigateTo}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <main>
        {/* Section 1: Hero */}
        <HeroSection
          headlineRef={heroHeadlineRef}
          line1Ref={heroLine1Ref}
          line2Ref={heroLine2Ref}
          onNavigate={navigateTo}
        />

        {/* Section 2: Runway 3-model carousel */}
        <RunwaySection
          sectionRef={runwaySectionRef}
          isInView={runwayInView}
          onAddLook={handleAddLook}
          onOpenProduct={setActiveProduct}
        />

        {/* Section 3: Drop 01 pinned horizontal scroll track */}
        <DropSection
          sectionRef={dropSectionRef}
          trackRef={dropTrackRef}
          fillRef={dropFillRef}
          onOpenProduct={setActiveProduct}
          onQuickAdd={(p, sz) => addToCart(p, sz, 1)}
          onNavigateShop={() => navigateTo('shop')}
        />

        {/* Section 4: Campaign 02 poster with split headline */}
        <CampaignSection
          sectionRef={campaignSectionRef}
          line1Ref={campaignLine1Ref}
          line2Ref={campaignLine2Ref}
          onOpenProduct={setActiveProduct}
          onNavigateShop={() => navigateTo('shop')}
        />

        {/* Expanded Arabic E-Commerce Storefront (10 products in EGP) */}
        <ShopSection
          sectionRef={shopSectionRef}
          onOpenProduct={setActiveProduct}
          onQuickAdd={(p, sz) => addToCart(p, sz, 1)}
        />
      </main>

      <Footer
        onNavigate={navigateTo}
        onOpenOrders={() => setOrdersOpen(true)}
        ordersCount={orders.length}
      />

      {/* Interactive Modals & Drawers */}
      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={addToCart}
      />

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={setActiveProduct}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        promoCode={promoCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onApplyPromo={setPromoCode}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        promoCode={promoCode}
        onClose={() => setCheckoutOpen(false)}
        onCompleteOrder={handleCompleteOrder}
      />

      <OrdersModal
        open={ordersOpen}
        orders={orders}
        onClose={() => setOrdersOpen(false)}
      />

      {/* Clean Action Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[160] bg-[#151919] text-[#ECEAE7] px-5 py-3 text-[13.5px] font-bold shadow-xl flex items-center gap-4 anim-up whitespace-nowrap"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setCartOpen(true);
            }}
            className="text-[#4F7FAE] underline underline-offset-4 cursor-pointer"
          >
            عرض السلة
          </button>
        </div>
      )}
    </div>
  );
}
