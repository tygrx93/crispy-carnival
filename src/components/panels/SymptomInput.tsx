/**
 * Symptom Input Panel
 *
 * Allows users to input symptoms via free text and structured clusters.
 * Explicitly educational - no diagnostic language.
 */

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, AlertCircle, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import {
  findMatchingSymptoms,
  getSymptomCategories,
  getClustersByCategory,
  getSymptomCluster,
} from '../../utils/symptomNormalizer';
import {
  findInterpretationsForSymptoms,
} from '../../utils/interpretationEngine';
import type { SymptomId } from '../../types';
import { createSymptomId } from '../../types';

export function SymptomInput() {
  const symptomInput = useAppStore((s) => s.symptomInput);
  const setFreeText = useAppStore((s) => s.setFreeText);
  const toggleSymptomCluster = useAppStore((s) => s.toggleSymptomCluster);
  const clearSymptoms = useAppStore((s) => s.clearSymptoms);
  const setInferredSymptoms = useAppStore((s) => s.setInferredSymptoms);
  const setActiveInterpretations = useAppStore((s) => s.setActiveInterpretations);
  const canAddMore = useAppStore((s) => s.canAddMoreSymptoms());
  const featureAccess = useAppStore((s) => s.getFeatureAccess());

  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [showInferred, setShowInferred] = useState(false);

  const categories = getSymptomCategories();

  // Find matching symptoms from free text
  useEffect(() => {
    if (symptomInput.freeText.length >= 3) {
      const matches = findMatchingSymptoms(symptomInput.freeText, 0.5);
      setInferredSymptoms(matches);
      setShowInferred(matches.length > 0);
    } else {
      setInferredSymptoms([]);
      setShowInferred(false);
    }
  }, [symptomInput.freeText, setInferredSymptoms]);

  // Update interpretations when symptoms change
  useEffect(() => {
    const allSymptoms = [
      ...symptomInput.selectedClusters,
      ...symptomInput.inferredSymptoms
        .filter((s) => s.matchConfidence > 0.7)
        .map((s) => s.symptomId),
    ];

    const uniqueSymptoms = [...new Set(allSymptoms)];
    const interpretations = findInterpretationsForSymptoms(uniqueSymptoms);
    setActiveInterpretations(interpretations);
  }, [symptomInput.selectedClusters, symptomInput.inferredSymptoms, setActiveInterpretations]);

  const selectedClustersData = useMemo(
    () =>
      symptomInput.selectedClusters
        .map((id) => getSymptomCluster(id))
        .filter(Boolean),
    [symptomInput.selectedClusters]
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-white/5">
        <h2 className="text-sm font-medium text-white mb-1">Explore Symptoms</h2>
        <p className="text-xs text-primary-400">
          Describe what you&apos;re experiencing to explore acupressure interpretations.
        </p>
      </div>

      {/* Free text input */}
      <div className="p-4 border-b border-white/5">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-500"
          />
          <input
            type="text"
            value={symptomInput.freeText}
            onChange={(e) => setFreeText(e.target.value)}
            placeholder="Describe what you're feeling..."
            className="w-full bg-surface-lighter border border-white/5 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white placeholder-primary-500 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20"
          />
        </div>

        {/* Inferred symptoms */}
        <AnimatePresence>
          {showInferred && symptomInput.inferredSymptoms.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3"
            >
              <div className="flex items-center gap-1.5 text-xs text-primary-400 mb-2">
                <Sparkles size={12} />
                <span>Matched patterns:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {symptomInput.inferredSymptoms.slice(0, 3).map((match) => {
                  const cluster = getSymptomCluster(match.symptomId);
                  if (!cluster) return null;

                  const isSelected = symptomInput.selectedClusters.includes(
                    match.symptomId
                  );

                  return (
                    <button
                      key={match.symptomId.toString()}
                      onClick={() => toggleSymptomCluster(match.symptomId)}
                      disabled={!canAddMore && !isSelected}
                      className={`px-2 py-1 text-xs rounded-md transition-colors ${
                        isSelected
                          ? 'bg-accent/30 text-accent-light border border-accent/40'
                          : 'bg-surface-lighter text-primary-300 border border-white/5 hover:border-accent/30'
                      } ${!canAddMore && !isSelected ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {cluster.label}
                      <span className="ml-1 text-primary-500">
                        {Math.round(match.matchConfidence * 100)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Selected symptoms */}
      {selectedClustersData.length > 0 && (
        <div className="p-4 border-b border-white/5 bg-surface-lighter/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-primary-400">
              Selected ({selectedClustersData.length}
              {!featureAccess.allSchoolsVisible && ` / ${featureAccess.maxSymptomClusters}`})
            </span>
            <button
              onClick={clearSymptoms}
              className="text-xs text-primary-500 hover:text-primary-300 transition-colors"
            >
              Clear all
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selectedClustersData.map((cluster) => (
              <span
                key={cluster!.id}
                className="inline-flex items-center gap-1 px-2 py-1 bg-accent/20 text-accent-light text-xs rounded-md border border-accent/30"
              >
                {cluster!.label}
                <button
                  onClick={() => toggleSymptomCluster(createSymptomId(cluster!.id))}
                  className="hover:text-white transition-colors"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Category browser */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="text-xs text-primary-500 px-2 py-1 mb-1">
          Or browse by category:
        </div>

        {categories.map((category) => {
          const clusters = getClustersByCategory(category.id);
          const isExpanded = expandedCategory === category.id;

          return (
            <div key={category.id} className="mb-1">
              <button
                onClick={() =>
                  setExpandedCategory(isExpanded ? null : category.id)
                }
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-primary-300 hover:bg-white/5 transition-colors"
              >
                <span>{category.label}</span>
                {isExpanded ? (
                  <ChevronUp size={14} />
                ) : (
                  <ChevronDown size={14} />
                )}
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="pl-4 pr-2 py-1 space-y-1">
                      {clusters.map((cluster) => {
                        const isSelected = symptomInput.selectedClusters.includes(
                          createSymptomId(cluster.id)
                        );

                        return (
                          <button
                            key={cluster.id}
                            onClick={() =>
                              toggleSymptomCluster(createSymptomId(cluster.id))
                            }
                            disabled={!canAddMore && !isSelected}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                              isSelected
                                ? 'bg-accent/20 text-accent-light border border-accent/30'
                                : 'text-primary-400 hover:bg-white/5 border border-transparent'
                            } ${!canAddMore && !isSelected ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            <div className="font-medium">{cluster.label}</div>
                            <div className="text-primary-500 mt-0.5 line-clamp-2">
                              {cluster.description}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Educational reminder */}
      <div className="p-3 border-t border-white/5 bg-amber-500/5">
        <div className="flex items-start gap-2 text-xs text-amber-400/80">
          <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
          <span>
            This tool explores traditional acupressure interpretations for
            educational purposes. It does not diagnose conditions or recommend
            treatments.
          </span>
        </div>
      </div>
    </div>
  );
}
