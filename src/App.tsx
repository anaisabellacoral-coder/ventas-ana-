import React from 'react';
import { AboutView } from './components/AboutView';
import { AdminPanel } from './components/AdminPanel';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LegalModal } from './components/LegalModal';
import { ListsView } from './components/ListsView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { Storefront } from './components/Storefront';
import { SubscriptionsView } from './components/SubscriptionsView';
import { StoreProvider, useStore } from './context/StoreContext';

const MainShell: React.FC = () => {
  const { activeView, toastMessage } = useStore();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 no-print">
        {activeView === 'storefront' && <Storefront />}
        {activeView === 'subscriptions' && <SubscriptionsView />}
        {activeView === 'lists' && <ListsView />}
        {activeView === 'about' && <AboutView />}
        {activeView === 'admin' && <AdminPanel />}
      </main>

      <Footer />

      <ProductDetailModal />
      <CartCheckoutDrawer />
      <LegalModal />

      {/* Quiet, non-intrusive accessible notification */}
      <div aria-live="polite" className="fixed bottom-4 right-4 z-50 no-print">
        {toastMessage && (
          <div
            className="px-4 py-3 rounded-lg border text-sm font-medium max-w-sm"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--accent-primary)',
              color: 'var(--text-primary)',
            }}
          >
            {toastMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <MainShell />
    </StoreProvider>
  );
}
