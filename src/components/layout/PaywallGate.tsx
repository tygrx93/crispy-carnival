/**
 * Paywall Gate Component
 *
 * Modal that appears when free tier limits are reached.
 * Explains paid tier benefits without being aggressive.
 */

import { motion } from 'framer-motion';
import { X, Unlock, CheckCircle, Sparkles } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

export function PaywallGate() {
  const showPaywall = useAppStore((s) => s.ui.showPaywall);
  const setShowPaywall = useAppStore((s) => s.setShowPaywall);
  const setTier = useAppStore((s) => s.setTier);

  if (!showPaywall) return null;

  const handleUpgrade = () => {
    // In production, this would redirect to Stripe checkout
    // For now, we'll simulate upgrading for demo purposes
    setTier('paid');
    setShowPaywall(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={() => setShowPaywall(false)}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="glass-panel max-w-md w-full p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-accent-light flex items-center justify-center">
              <Unlock size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Unlock Full Access
              </h2>
              <p className="text-sm text-primary-400">
                Continue your exploration
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowPaywall(false)}
            className="p-2 rounded-lg hover:bg-white/5 text-primary-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Current limit message */}
        <div className="p-4 bg-amber-500/10 rounded-lg border border-amber-500/20 mb-6">
          <p className="text-sm text-amber-200/80">
            You&apos;ve reached the free tier limit. Upgrade to explore more symptoms
            and compare all acupressure traditions.
          </p>
        </div>

        {/* Benefits */}
        <div className="space-y-3 mb-6">
          <h3 className="text-sm font-medium text-white flex items-center gap-2">
            <Sparkles size={14} className="text-accent" />
            Full Access Includes
          </h3>

          <ul className="space-y-2">
            {[
              'Unlimited symptom exploration',
              'All 6+ acupressure traditions',
              'Detailed point rationales',
              'Cross-tradition comparison',
              'Disagreement analysis',
              'Export and save explorations',
            ].map((benefit) => (
              <li
                key={benefit}
                className="flex items-center gap-2 text-sm text-primary-300"
              >
                <CheckCircle size={14} className="text-accent flex-shrink-0" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        {/* Pricing */}
        <div className="p-4 bg-surface-lighter rounded-lg mb-6 text-center">
          <div className="text-3xl font-bold text-white">
            $9<span className="text-lg font-normal text-primary-400">/month</span>
          </div>
          <p className="text-xs text-primary-500 mt-1">
            Cancel anytime • No commitment
          </p>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <button
            onClick={handleUpgrade}
            className="w-full py-3 px-4 bg-gradient-to-r from-accent to-accent-light hover:from-accent-light hover:to-accent rounded-lg text-white font-medium transition-all hover:shadow-lg hover:shadow-accent/20"
          >
            Upgrade Now
          </button>
          <button
            onClick={() => setShowPaywall(false)}
            className="w-full py-2.5 px-4 text-primary-400 hover:text-primary-300 text-sm transition-colors"
          >
            Continue with Free Tier
          </button>
        </div>

        {/* Security note */}
        <p className="text-xs text-center text-primary-500 mt-4">
          Secure payment via Stripe • Your data stays private
        </p>
      </motion.div>
    </motion.div>
  );
}
