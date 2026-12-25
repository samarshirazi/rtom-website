import { useState, useEffect, useCallback, useRef } from 'react';
import type { CartItem, Dish } from './types';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MenuSection } from './components/MenuSection';
import { DishModal } from './components/DishModal';
import { CateringCalculator } from './components/CateringCalculator';
import { StorySection } from './components/StorySection';
import { CartDrawer } from './components/CartDrawer';
import { InstallBanner } from './components/InstallBanner';
import { Footer } from './components/Footer';
import { OneDishPage } from './components/OneDishPage';
import { LambShankDailyPopup } from './components/LambShankDailyPopup';
import { FloatingCallButton } from './components/FloatingCallButton';
import { DISHES } from './data/dishes';
import { fetchLiveDishes, fetchLiveSameDayStock } from './lib/supabaseDishes';
import { SUPABASE_DISH_MAP, isSingleShankPlate } from './lib/dishMap';
import { BUSINESS_WHATSAPP } from './lib/constants';
import { submitCateringInquiry } from './lib/orderApi';
import { OLD_PLATTER_ID, PLATTER_ID } from './lib/platter';
import { loadChatWidget } from './lib/chatWidget';
import { trackPageView, trackViewContent, trackAddToCart, trackLead } from './lib/metaPixel';

const SAFE_FALLBACK_DISHES: Dish[] = DISHES.filter(
  (d) => d.id === 'rtom-lamb-shank' || d.name.toLowerCase().includes('lamb shank'),
);

function dishIdFromUrl(): string | null {
  return typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('dish');
}

function urlWithDish(dishId: string | null): string {
  const url = new URL(window.location.href);
  if (dishId) url.searchParams.set('dish', dishId);
  else url.searchParams.delete('dish');
  return url.pathname + url.search + url.hash;
}

export function App() {
  // Until the live menu loads, only the lamb shank (fixed at $34) is known
  // for sure, so the static list is never shown with stale dishes/prices.
  const [dishes, setDishes] = useState<Dish[]>(SAFE_FALLBACK_DISHES);
  const [menuLoaded, setMenuLoaded] = useState(false);
  const [todayStock, setTodayStock] = useState<Record<string, number>>({});
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  // The open dish page lives in the address (?dish=<id>), so it can be shared
  // and the phone's back button closes it.
  const [openDishId, setOpenDishId] = useState<string | null>(dishIdFromUrl);
  const openedHereRef = useRef(false);
  const openDish = menuLoaded && openDishId
    ? dishes.find((d) => d.id === openDishId)
      // Old links to the BBQ Platter open the platter that replaced it.
      || (openDishId === OLD_PLATTER_ID && dishes.find((d) => d.id === PLATTER_ID))
      || null
    : null;
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Chat bubble (GoHighLevel), loaded after the page so it never slows it down.
  useEffect(() => {
    const t = window.setTimeout(loadChatWidget, 2500);
    return () => window.clearTimeout(t);
  }, []);

  // Load live dishes and live stock from Supabase in background
  useEffect(() => {
    fetchLiveDishes()
      .then((live) => {
        if (live && live.length > 0) {
          setDishes(live);
        }
      })
      .finally(() => setMenuLoaded(true));
    fetchLiveSameDayStock().then((stock) => {
      if (stock) {
        setTodayStock(stock);
      }
    });
  }, []);

  const getDishRemainingStock = (dish: Dish | null): number | null => {
    if (!dish || !todayStock) return null;
    if (todayStock[dish.id] !== undefined) return todayStock[dish.id];
    const uuid = SUPABASE_DISH_MAP[dish.id];
    if (uuid && todayStock[uuid] !== undefined) return todayStock[uuid];
    const lower = dish.name.toLowerCase();
    for (const [stockDishId, remaining] of Object.entries(todayStock)) {
      if (isSingleShankPlate(dish) && stockDishId === SUPABASE_DISH_MAP['rtom-lamb-shank']) {
        return remaining;
      }
      if (lower.includes('chicken') && stockDishId === '0c614cf5-5352-4dad-aa0d-a603c185e634') {
        return remaining;
      }
    }
    return null;
  };

  // Routing state: 'home' or 'lamb-shank'
  const [currentView, setCurrentView] = useState<'home' | 'lamb-shank'>(() => {
    if (typeof window === 'undefined') return 'home';
    const p = window.location.pathname.toLowerCase();
    const h = window.location.hash.toLowerCase();
    return p === '/lamb-shank' || p === '/lamb-shank-on-rice' || h === '#lamb-shank'
      ? 'lamb-shank'
      : 'home';
  });

  // Sync browser back/forward buttons and hash navigation
  useEffect(() => {
    const handlePopState = () => {
      openedHereRef.current = false;
      setOpenDishId(dishIdFromUrl());
      const p = window.location.pathname.toLowerCase();
      const h = window.location.hash.toLowerCase();
      if (p === '/lamb-shank' || p === '/lamb-shank-on-rice' || h === '#lamb-shank') {
        setCurrentView('lamb-shank');
      } else {
        setCurrentView('home');
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  // Track page view on currentView change
  useEffect(() => {
    trackPageView(currentView === 'lamb-shank' ? 'Lamb Shank Landing Page' : 'Storefront Home');
  }, [currentView]);

  // Track ViewContent when dish modal is opened
  useEffect(() => {
    if (openDish) trackViewContent(openDish);
    // Once per dish opened, not again when the menu data refreshes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openDish?.id]);

  const handleOpenDish = (dish: Dish) => {
    window.history.pushState(null, '', urlWithDish(dish.id));
    openedHereRef.current = true;
    setOpenDishId(dish.id);
  };

  const handleCloseDish = useCallback(() => {
    if (openedHereRef.current) {
      window.history.back();
      return;
    }
    window.history.replaceState(null, '', urlWithDish(null));
    setOpenDishId(null);
  }, []);

  const handleNavigateToLambShank = () => {
    window.history.pushState(null, '', '/lamb-shank');
    setCurrentView('lamb-shank');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHome = () => {
    window.history.pushState(null, '', '/');
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateSection = (sectionId: string) => {
    if (currentView !== 'home') {
      handleBackToHome();
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAddToCart = (
    dish: Dish,
    quantity: number,
    selectedOptions: { groupId: string; groupName: string; optionId: string; optionName: string; priceDelta: number }[],
    unitPrice: number
  ) => {
    const cartId = `${dish.id}-${selectedOptions.map((o) => o.optionId).sort().join('-') || 'default'}`;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.cartId === cartId);
      if (existingIndex >= 0) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          itemTotal: newQty * unitPrice,
        };
        return updated;
      }

      const newItem: CartItem = {
        cartId,
        dishId: dish.id,
        name: dish.name,
        basePrice: dish.price,
        unitPrice,
        quantity,
        selectedOptions,
        portionSize: dish.portionSize,
        itemTotal: quantity * unitPrice,
        image: dish.image,
      };
      return [...prev, newItem];
    });

    // Track AddToCart in Meta Pixel
    trackAddToCart({
      id: dish.id,
      name: dish.name,
      price: unitPrice,
      quantity,
    });

    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (cartId: string, newQty: number) => {
    if (newQty <= 0) {
      setCartItems((prev) => prev.filter((item) => item.cartId !== cartId));
    } else {
      setCartItems((prev) =>
        prev.map((item) => (item.cartId === cartId ? { ...item, quantity: newQty, itemTotal: newQty * item.unitPrice } : item))
      );
    }
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleCateringInquiry = (summary: string, customer: { name: string; phone: string }) => {
    // Track Lead in Meta Pixel
    trackLead('Catering Inquiry', { summary });

    // Opened before waiting for the save, or the browser would block it as a popup.
    window.open(`${BUSINESS_WHATSAPP}?text=${encodeURIComponent(summary)}`, '_blank');
    return submitCateringInquiry({ customerName: customer.name, customerPhone: customer.phone, notes: summary });
  };

  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-cream)' }}>
      {/* Install Banner */}
      <InstallBanner />

      {/* Header: Rendered on home view; Funnel Page uses its own unified sticky funnel header to prevent double-header collisions */}
      {currentView === 'home' && (
        <Header
          cartItemCount={cartItemCount}
          onOpenCart={() => setIsCartOpen(true)}
          onNavigateSection={handleNavigateSection}
          onNavigateToLambShank={handleNavigateToLambShank}
        />
      )}

      {/* Main Content: Either Funnel Page OR Storefront */}
      {currentView === 'lamb-shank' ? (
        <main style={{ flex: 1 }}>
          <OneDishPage />
        </main>
      ) : (
        <main style={{ flex: 1 }}>
          <HeroSection
            onExploreMenu={() => handleNavigateSection('menu')}
            onOpenCatering={() => handleNavigateSection('catering')}
          />

          <MenuSection
            dishes={dishes}
            loading={!menuLoaded}
            todayStock={todayStock}
            onSelectDish={handleOpenDish}
            onNavigateToLambShank={handleNavigateToLambShank}
          />

          <CateringCalculator onSubmitInquiry={handleCateringInquiry} />

          <StorySection />
        </main>
      )}

      {/* Floating call icon beside the chat bubble (home view, same as the chat) */}
      {currentView === 'home' && <FloatingCallButton />}

      {/* Footer */}
      <Footer onNavigateSection={handleNavigateSection} />

      {/* Dish page */}
      {openDish && currentView === 'home' && (
        <DishModal
          key={openDish.id}
          dish={openDish}
          dishes={dishes}
          remainingStock={getDishRemainingStock(openDish)}
          onClose={handleCloseDish}
        />
      )}

      {/* Cart Slide-Over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
        dishes={dishes}
      />

      {/* Daily Lamb Shank Special Popup Announcement */}
      {currentView === 'home' && !openDishId && (
        <LambShankDailyPopup
          onViewFeast={handleNavigateToLambShank}
          onQuickAdd={() => {
            const shank =
              dishes.find(isSingleShankPlate) || dishes[0];
            const firstGroup = shank.variationGroups?.[0];
            const defaultBase = firstGroup?.options?.[0];
            const selectedOpts =
              firstGroup && defaultBase
                ? [
                    {
                      groupId: firstGroup.id,
                      groupName: firstGroup.name,
                      optionId: defaultBase.id,
                      optionName: defaultBase.name,
                      priceDelta: defaultBase.priceDelta,
                    },
                  ]
                : [];
            handleAddToCart(shank, 1, selectedOpts, shank.price + (defaultBase?.priceDelta || 0));
          }}
        />
      )}
    </div>
  );
}

export default App;
