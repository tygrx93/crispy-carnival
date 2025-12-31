/**
 * App Shell Component
 *
 * Main layout structure with sidebar panels and 3D viewport.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  X,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Crown,
} from 'lucide-react';
import { Scene } from '../3d/Scene';
import { ViewportControls } from '../3d/ViewportControls';
import { SymptomInput } from '../panels/SymptomInput';
import { InterpretationPanel } from '../panels/InterpretationPanel';
import { PointDetailPanel } from '../panels/PointDetailPanel';
import { useAppStore } from '../../stores/useAppStore';

export function AppShell() {
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const selectedPoint = useAppStore((s) => s.interpretation.selectedPoint);
  const tier = useAppStore((s) => s.session.tier);
  const setCurrentEducationalTopic = useAppStore(
    (s) => s.setCurrentEducationalTopic
  );

  return (
    <div className="h-screen flex flex-col bg-[#0f1115] overflow-hidden">
      {/* Header */}
      <header className="h-14 flex items-center justify-between px-4 border-b border-white/5 bg-surface/50 backdrop-blur-sm flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setLeftPanelOpen(!leftPanelOpen)}
            className="p-2 rounded-lg hover:bg-white/5 text-primary-400 hover:text-white transition-colors lg:hidden"
          >
            {leftPanelOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-light flex items-center justify-center">
              <span className="text-white font-bold text-sm">AP</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-white">
                Acupressure Explorer
              </h1>
              <span className="educational-badge">
                Educational Tool
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {tier === 'paid' && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 text-xs rounded-full border border-amber-500/30">
              <Crown size={12} />
              Pro
            </span>
          )}

          <button
            onClick={() => setCurrentEducationalTopic('uncertainty')}
            className="p-2 rounded-lg hover:bg-white/5 text-primary-400 hover:text-white transition-colors"
            title="How to read uncertainty"
          >
            <HelpCircle size={20} />
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left panel - Symptom Input */}
        <AnimatePresence mode="wait">
          {leftPanelOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 20, stiffness: 200 }}
              className="h-full border-r border-white/5 bg-surface/30 backdrop-blur-sm flex-shrink-0 overflow-hidden"
            >
              <div className="w-80 h-full overflow-hidden">
                <SymptomInput />
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Panel toggle - left */}
        <button
          onClick={() => setLeftPanelOpen(!leftPanelOpen)}
          className="hidden lg:flex items-center justify-center w-6 bg-surface/50 border-r border-white/5 text-primary-500 hover:text-white hover:bg-surface transition-colors"
        >
          {leftPanelOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>

        {/* Center - 3D Viewport */}
        <main className="flex-1 relative bg-gradient-to-b from-[#0f1115] to-[#1a1d23]">
          <Scene />
          <ViewportControls />

          {/* Overlay hints when no symptoms selected */}
          {useAppStore.getState().symptomInput.selectedClusters.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center px-4">
                <p className="text-lg text-primary-400 mb-2">
                  Select symptoms to begin
                </p>
                <p className="text-sm text-primary-500">
                  Use the left panel to explore symptom patterns
                </p>
              </div>
            </div>
          )}
        </main>

        {/* Panel toggle - right */}
        <button
          onClick={() => setRightPanelOpen(!rightPanelOpen)}
          className="hidden lg:flex items-center justify-center w-6 bg-surface/50 border-l border-white/5 text-primary-500 hover:text-white hover:bg-surface transition-colors"
        >
          {rightPanelOpen ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>

        {/* Right panel - Interpretations or Point Detail */}
        <AnimatePresence mode="wait">
          {rightPanelOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 20, stiffness: 200 }}
              className="h-full border-l border-white/5 bg-surface/30 backdrop-blur-sm flex-shrink-0 overflow-hidden"
            >
              <div className="w-[360px] h-full overflow-hidden">
                <AnimatePresence mode="wait">
                  {selectedPoint ? (
                    <motion.div
                      key="point-detail"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="h-full"
                    >
                      <PointDetailPanel />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="interpretations"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="h-full"
                    >
                      <InterpretationPanel />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* Footer disclaimer */}
      <footer className="h-8 flex items-center justify-center px-4 border-t border-white/5 bg-surface/30">
        <p className="text-xs text-primary-500">
          Educational exploration tool • Not medical advice • Consult healthcare
          providers for health concerns
        </p>
      </footer>
    </div>
  );
}
