/**
 * Acupressure 3D Explorer
 *
 * A truthful interface to a non-linear medical knowledge system.
 * Educational exploration of acupressure traditions.
 */

import { AnimatePresence } from 'framer-motion';
import { AppShell } from './components/layout/AppShell';
import { DisclaimerModal } from './components/educational/DisclaimerModal';
import { UncertaintyExplainer } from './components/educational/UncertaintyExplainer';
import { PaywallGate } from './components/layout/PaywallGate';

function App() {
  return (
    <>
      {/* Main application */}
      <AppShell />

      {/* Modal overlays */}
      <AnimatePresence>
        <DisclaimerModal />
        <UncertaintyExplainer />
        <PaywallGate />
      </AnimatePresence>
    </>
  );
}

export default App;
