/**
 * Uncertainty Explainer Component
 *
 * Educational overlay explaining how uncertainty is visualized
 * and why multiple interpretations exist.
 */

import { motion } from 'framer-motion';
import { X, HelpCircle, Layers, Palette, Circle, Target } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

export function UncertaintyExplainer() {
  const showOverlay = useAppStore((s) => s.ui.showEducationalOverlay);
  const topic = useAppStore((s) => s.ui.currentEducationalTopic);
  const setTopic = useAppStore((s) => s.setCurrentEducationalTopic);

  if (!showOverlay || topic !== 'uncertainty') return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={() => setTopic(null)}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="glass-panel max-w-2xl w-full p-6 max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
              <HelpCircle size={20} className="text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">
                Understanding Uncertainty
              </h2>
              <p className="text-sm text-primary-400">
                How this tool visualizes confidence and disagreement
              </p>
            </div>
          </div>
          <button
            onClick={() => setTopic(null)}
            className="p-2 rounded-lg hover:bg-white/5 text-primary-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Why uncertainty matters */}
          <section>
            <h3 className="text-sm font-medium text-white mb-3">
              Why We Show Uncertainty
            </h3>
            <p className="text-sm text-primary-300 leading-relaxed">
              Acupressure knowledge comes from multiple traditions developed
              over thousands of years. Rather than hiding this complexity, we
              believe showing it honestly helps you learn how these systems
              actually work. Disagreement between schools isn&apos;t a flaw—it&apos;s a
              feature of a living knowledge tradition.
            </p>
          </section>

          {/* Visual guide */}
          <section>
            <h3 className="text-sm font-medium text-white mb-4">
              Visual Guide
            </h3>

            <div className="grid gap-4">
              {/* Opacity/Glow */}
              <div className="p-4 bg-surface-lighter rounded-lg flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-accent/30 flex items-center justify-center">
                  <Circle size={20} className="text-accent" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-white mb-1">
                    Point Brightness
                  </h4>
                  <p className="text-xs text-primary-400">
                    Brighter, more opaque points have stronger documentation and
                    higher confidence. Fainter points indicate less certainty or
                    more debate about their role.
                  </p>
                </div>
              </div>

              {/* Size */}
              <div className="p-4 bg-surface-lighter rounded-lg flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-confidence-high/30 flex items-center justify-center">
                  <Target size={20} className="text-confidence-high" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-white mb-1">
                    Point Size
                  </h4>
                  <p className="text-xs text-primary-400">
                    Larger points appear in multiple traditions (consensus).
                    Smaller points may be unique to one school&apos;s interpretation.
                  </p>
                </div>
              </div>

              {/* Color rings */}
              <div className="p-4 bg-surface-lighter rounded-lg flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-500/30 flex items-center justify-center">
                  <Palette size={20} className="text-purple-400" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-white mb-1">
                    Color Rings
                  </h4>
                  <p className="text-xs text-primary-400">
                    Colored rings around points show which traditions include
                    them. Multiple rings indicate the point appears in multiple
                    schools&apos; interpretations.
                  </p>
                </div>
              </div>

              {/* Consensus indicator */}
              <div className="p-4 bg-surface-lighter rounded-lg flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-green-500/30 flex items-center justify-center">
                  <Layers size={20} className="text-green-400" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-white mb-1">
                    Green Ring (Consensus)
                  </h4>
                  <p className="text-xs text-primary-400">
                    A green outer ring indicates a point that appears across all
                    visible traditions. This suggests stronger agreement, but
                    doesn&apos;t mean the point is &quot;better&quot;—unique points have their
                    own validity within their traditions.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Confidence percentages */}
          <section>
            <h3 className="text-sm font-medium text-white mb-3">
              What Confidence Means
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-24">
                  <div className="confidence-bar">
                    <div className="confidence-bar-fill bg-confidence-high" style={{ width: '85%' }} />
                  </div>
                </div>
                <div className="text-xs text-primary-300">
                  <strong className="text-confidence-high">80-100%:</strong> Well-documented
                  in multiple sources, widely taught
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-24">
                  <div className="confidence-bar">
                    <div className="confidence-bar-fill bg-confidence-medium" style={{ width: '60%' }} />
                  </div>
                </div>
                <div className="text-xs text-primary-300">
                  <strong className="text-confidence-medium">50-79%:</strong> Documented
                  but with some variation or debate
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-24">
                  <div className="confidence-bar">
                    <div className="confidence-bar-fill bg-confidence-low" style={{ width: '35%' }} />
                  </div>
                </div>
                <div className="text-xs text-primary-300">
                  <strong className="text-confidence-low">Below 50%:</strong> Limited
                  documentation or significant disagreement
                </div>
              </div>
            </div>
            <p className="text-xs text-primary-500 mt-3">
              Note: Confidence reflects documentation strength, not therapeutic
              efficacy. A lower-confidence interpretation isn&apos;t necessarily
              &quot;wrong&quot;—it may represent a minority tradition or newer development.
            </p>
          </section>

          {/* Key principles */}
          <section className="p-4 bg-accent/10 rounded-lg border border-accent/20">
            <h3 className="text-sm font-medium text-accent-light mb-2">
              Key Principles
            </h3>
            <ul className="space-y-2 text-xs text-primary-300">
              <li className="flex items-start gap-2">
                <span className="text-accent">•</span>
                <span>No single tradition has a monopoly on knowledge</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent">•</span>
                <span>Disagreement reflects genuine complexity, not error</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent">•</span>
                <span>Confidence is about documentation, not effectiveness</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent">•</span>
                <span>Understanding uncertainty is part of learning</span>
              </li>
            </ul>
          </section>
        </div>

        {/* Close button */}
        <div className="mt-6">
          <button
            onClick={() => setTopic(null)}
            className="w-full py-2.5 px-4 bg-surface-lighter hover:bg-surface rounded-lg text-primary-300 hover:text-white text-sm font-medium transition-colors"
          >
            Got It
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
