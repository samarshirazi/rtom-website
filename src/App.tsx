import { useEffect } from 'react';
import { OneDishPage } from './components/OneDishPage';
import { trackPageView } from './lib/metaPixel';

// RTOM sells one dish for now (braised lamb shank over biryani, $34).
// Every path, including the /lamb-shank ad landing page, shows the same
// one-dish page, and ordering happens in the app (app.rtombbq.ca).
// The old multi-dish storefront components are kept in src/components for
// when the menu grows again.
export function App() {
  useEffect(() => {
    trackPageView('One Dish Landing');
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-cream)' }}>
      <OneDishPage />
    </div>
  );
}

export default App;
