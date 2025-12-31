/**
 * Disclaimer Modal
 *
 * Required acknowledgment before using the application.
 * Clearly establishes educational, non-medical nature.
 */

import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, BookOpen, Heart } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

export function DisclaimerModal() {
  const showDisclaimer = useAppStore((s) => s.ui.showDisclaimer);
  const hasAcknowledged = useAppStore((s) => s.session.hasAcknowledgedDisclaimer);
  const acknowledgeDisclaimer = useAppStore((s) => s.acknowledgeDisclaimer);

  if (!showDisclaimer || hasAcknowledged) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="glass-panel max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center">
            <BookOpen size={24} className="text-amber-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">
              Educational Exploration Tool
            </h2>
            <p className="text-sm text-primary-400">
              Please read before continuing
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4 mb-6">
          <div className="p-4 bg-amber-500/10 rounded-lg border border-amber-500/20">
            <div className="flex items-start gap-3">
              <AlertTriangle className="text-amber-400 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="text-sm font-medium text-amber-400 mb-1">
                  This Is Not Medical Advice
                </h3>
                <p className="text-sm text-amber-200/80">
                  This application is designed for educational exploration of
                  traditional acupressure knowledge. It does not provide medical
                  diagnoses, treatment recommendations, or healthcare advice.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-surface-lighter rounded-lg">
            <h3 className="text-sm font-medium text-white mb-2">
              What This Tool Does
            </h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-sm text-primary-300">
                <CheckCircle size={16} className="text-accent flex-shrink-0 mt-0.5" />
                <span>
                  Surfaces documented acupressure interpretations from multiple
                  traditions
                </span>
              </li>
              <li className="flex items-start gap-2 text-sm text-primary-300">
                <CheckCircle size={16} className="text-accent flex-shrink-0 mt-0.5" />
                <span>
                  Shows where different schools agree and disagree
                </span>
              </li>
              <li className="flex items-start gap-2 text-sm text-primary-300">
                <CheckCircle size={16} className="text-accent flex-shrink-0 mt-0.5" />
                <span>
                  Provides educational context about acupressure theory
                </span>
              </li>
              <li className="flex items-start gap-2 text-sm text-primary-300">
                <CheckCircle size={16} className="text-accent flex-shrink-0 mt-0.5" />
                <span>
                  Visualizes uncertainty and confidence levels honestly
                </span>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-surface-lighter rounded-lg">
            <h3 className="text-sm font-medium text-white mb-2">
              What This Tool Does NOT Do
            </h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-sm text-primary-400">
                <span className="text-red-400">✕</span>
                <span>Diagnose medical conditions</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-primary-400">
                <span className="text-red-400">✕</span>
                <span>Recommend treatments or therapies</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-primary-400">
                <span className="text-red-400">✕</span>
                <span>Replace consultation with healthcare providers</span>
              </li>
              <li className="flex items-start gap-2 text-sm text-primary-400">
                <span className="text-red-400">✕</span>
                <span>Guarantee any health outcomes</span>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-surface-lighter rounded-lg border-l-2 border-accent">
            <div className="flex items-start gap-3">
              <Heart className="text-accent flex-shrink-0 mt-0.5" size={18} />
              <div className="text-sm text-primary-300">
                <strong className="text-white">About Acupressure Traditions:</strong>{' '}
                Acupressure encompasses diverse schools of thought developed over
                thousands of years. This tool honors that plurality by showing
                multiple perspectives rather than claiming a single &quot;correct&quot;
                answer. Understanding these traditions requires study with
                qualified practitioners.
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <button
            onClick={acknowledgeDisclaimer}
            className="w-full py-3 px-4 bg-accent hover:bg-accent-light rounded-lg text-white font-medium transition-colors"
          >
            I Understand - Begin Exploration
          </button>
          <p className="text-xs text-center text-primary-500">
            By continuing, you acknowledge this is an educational tool and not
            a substitute for professional medical advice.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
