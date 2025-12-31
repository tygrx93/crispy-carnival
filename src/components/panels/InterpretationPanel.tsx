/**
 * Interpretation Panel
 *
 * Displays multiple interpretations from different schools.
 * Emphasizes divergence and uncertainty, not consensus.
 */

import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  AlertTriangle,
  ChevronRight,
  Lock,
  Eye,
  EyeOff,
  HelpCircle,
} from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import {
  getInterpretation,
  getSchool,
  getAllSchools,
  computeInterpretationComparison,
  getPoint,
} from '../../utils/interpretationEngine';
import type { SchoolId, InterpretationId, PointId } from '../../types';
import { createSchoolId, createPointId } from '../../types';

function ConfidenceBar({ value, label }: { value: number; label?: string }) {
  const getColor = () => {
    if (value >= 0.8) return 'bg-confidence-high';
    if (value >= 0.5) return 'bg-confidence-medium';
    return 'bg-confidence-low';
  };

  return (
    <div className="flex items-center gap-2">
      <div className="confidence-bar flex-1">
        <div
          className={`confidence-bar-fill ${getColor()}`}
          style={{ width: `${value * 100}%` }}
        />
      </div>
      {label && <span className="text-xs text-primary-500">{label}</span>}
    </div>
  );
}

function SchoolToggle({
  schoolId,
  isVisible,
  onToggle,
  locked,
}: {
  schoolId: SchoolId;
  isVisible: boolean;
  onToggle: () => void;
  locked: boolean;
}) {
  const school = getSchool(schoolId);
  if (!school) return null;

  return (
    <button
      onClick={onToggle}
      disabled={locked}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all ${
        isVisible
          ? 'bg-surface-lighter border border-white/10'
          : 'border border-transparent hover:bg-white/5'
      } ${locked ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <div
        className="w-3 h-3 rounded-full"
        style={{ backgroundColor: school.displayColor }}
      />
      <span className={isVisible ? 'text-white' : 'text-primary-400'}>
        {school.name}
      </span>
      {locked ? (
        <Lock size={12} className="text-primary-500" />
      ) : isVisible ? (
        <Eye size={12} className="text-primary-400" />
      ) : (
        <EyeOff size={12} className="text-primary-500" />
      )}
    </button>
  );
}

function InterpretationCard({
  interpretationId,
  onPointClick,
}: {
  interpretationId: InterpretationId;
  onPointClick: (pointId: PointId) => void;
}) {
  const featureAccess = useAppStore((s) => s.getFeatureAccess());
  const interp = getInterpretation(interpretationId);
  const school = interp ? getSchool(interp.schoolId) : null;

  if (!interp || !school) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-panel p-4 mb-3"
    >
      {/* School header */}
      <div className="flex items-center gap-2 mb-3">
        <div
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: school.displayColor }}
        />
        <span className="text-sm font-medium text-white">{school.name}</span>
      </div>

      {/* Confidence */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs text-primary-400 mb-1">
          <span>Interpretation confidence</span>
          <span>{Math.round(interp.confidence.value * 100)}%</span>
        </div>
        <ConfidenceBar value={interp.confidence.value} />
        <p className="text-xs text-primary-500 mt-1">
          {interp.confidence.explanation}
        </p>
      </div>

      {/* Rationale */}
      <div className="mb-3">
        <p className="text-xs text-primary-300 leading-relaxed">
          {interp.rationale.summary}
        </p>
        {featureAccess.detailedRationales && (
          <p className="text-xs text-primary-400 mt-2 leading-relaxed">
            {interp.rationale.detailed}
          </p>
        )}
        {!featureAccess.detailedRationales && (
          <div className="flex items-center gap-1 mt-2 text-xs text-accent">
            <Lock size={10} />
            <span>Full rationale available with paid access</span>
          </div>
        )}
      </div>

      {/* Points */}
      <div className="mb-3">
        <div className="text-xs text-primary-400 mb-2">
          Points in this interpretation:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {interp.pointMappings.map((pm) => {
            const point = getPoint(pm.pointId);
            return (
              <button
                key={pm.pointId}
                onClick={() => onPointClick(createPointId(pm.pointId))}
                className={`px-2 py-1 rounded text-xs transition-colors border ${
                  pm.role === 'primary'
                    ? 'bg-accent/20 border-accent/30 text-accent-light'
                    : 'bg-surface-lighter border-white/5 text-primary-300'
                } hover:border-accent/50`}
              >
                {point?.names.code || pm.pointId}
                <span className="text-primary-500 ml-1">
                  ({Math.round(pm.confidence.value * 100)}%)
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Disagreements */}
      {interp.disagreements.length > 0 && featureAccess.disagreementAnalysis && (
        <div className="border-t border-white/5 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-amber-400 mb-2">
            <AlertTriangle size={12} />
            <span>Points of debate</span>
          </div>
          {interp.disagreements.map((d, i) => (
            <div key={i} className="text-xs text-primary-400 mb-2">
              <span className="text-primary-300">{d.aspect}:</span> {d.significance}
            </div>
          ))}
        </div>
      )}

      {/* Sources */}
      {interp.sources.length > 0 && (
        <div className="border-t border-white/5 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-primary-500 mb-1">
            <BookOpen size={12} />
            <span>Sources</span>
          </div>
          <div className="text-xs text-primary-500">
            {interp.sources.map((s) => s.title).join(', ')}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export function InterpretationPanel() {
  const symptomInput = useAppStore((s) => s.symptomInput);
  const interpretation = useAppStore((s) => s.interpretation);
  const toggleSchoolVisibility = useAppStore((s) => s.toggleSchoolVisibility);
  const setSelectedPoint = useAppStore((s) => s.setSelectedPoint);
  const featureAccess = useAppStore((s) => s.getFeatureAccess());

  const allSchools = getAllSchools();

  // Filter interpretations by visible schools
  const visibleInterpretations = useMemo(() => {
    return interpretation.activeInterpretations.filter((id) => {
      const interp = getInterpretation(id);
      return (
        interp &&
        interpretation.visibleSchools.some(
          (s) => s.toString() === interp.schoolId
        )
      );
    });
  }, [interpretation.activeInterpretations, interpretation.visibleSchools]);

  // Compute comparison
  const comparison = useMemo(() => {
    if (visibleInterpretations.length < 2) return null;

    return computeInterpretationComparison(
      symptomInput.selectedClusters,
      interpretation.activeInterpretations,
      interpretation.visibleSchools
    );
  }, [
    symptomInput.selectedClusters,
    interpretation.activeInterpretations,
    interpretation.visibleSchools,
    visibleInterpretations.length,
  ]);

  const hasSymptoms = symptomInput.selectedClusters.length > 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-white/5">
        <h2 className="text-sm font-medium text-white mb-1">Interpretations</h2>
        <p className="text-xs text-primary-400">
          Multiple schools of thought, not a single answer.
        </p>
      </div>

      {/* School toggles */}
      <div className="p-3 border-b border-white/5">
        <div className="text-xs text-primary-500 mb-2">Visible traditions:</div>
        <div className="flex flex-wrap gap-1.5">
          {allSchools.map((school, index) => {
            const schoolId = createSchoolId(school.id);
            const isVisible = interpretation.visibleSchools.some(
              (s) => s.toString() === school.id
            );
            // Free tier only allows first school
            const locked =
              !featureAccess.allSchoolsVisible &&
              index > 0 &&
              !isVisible;

            return (
              <SchoolToggle
                key={school.id}
                schoolId={schoolId}
                isVisible={isVisible}
                onToggle={() => toggleSchoolVisibility(schoolId)}
                locked={locked}
              />
            );
          })}
        </div>
        {!featureAccess.allSchoolsVisible && (
          <div className="flex items-center gap-1 mt-2 text-xs text-accent">
            <Lock size={10} />
            <span>Unlock all traditions with paid access</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {!hasSymptoms ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-12 h-12 rounded-full bg-surface-lighter flex items-center justify-center mb-3">
              <HelpCircle size={24} className="text-primary-500" />
            </div>
            <p className="text-sm text-primary-400 mb-1">No symptoms selected</p>
            <p className="text-xs text-primary-500">
              Select symptoms to explore acupressure interpretations from
              different traditions.
            </p>
          </div>
        ) : visibleInterpretations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <p className="text-sm text-primary-400 mb-1">
              No interpretations found
            </p>
            <p className="text-xs text-primary-500">
              Try selecting different symptoms or enabling more traditions.
            </p>
          </div>
        ) : (
          <>
            {/* Comparison summary */}
            {comparison && featureAccess.comparativeView && (
              <div className="glass-panel p-3 mb-4 border-l-2 border-accent">
                <div className="text-xs font-medium text-white mb-2">
                  Cross-tradition Analysis
                </div>
                {comparison.consensus.length > 0 && (
                  <div className="mb-2">
                    <span className="text-xs text-confidence-high">
                      Consensus points:
                    </span>
                    <span className="text-xs text-primary-300 ml-1">
                      {comparison.consensus
                        .map((c) => getPoint(c.pointId)?.names.code)
                        .join(', ')}
                    </span>
                  </div>
                )}
                {comparison.unique.length > 0 && (
                  <div>
                    <span className="text-xs text-amber-400">
                      Tradition-specific:
                    </span>
                    <span className="text-xs text-primary-400 ml-1">
                      {comparison.unique.length} points vary by school
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Interpretation cards */}
            <AnimatePresence mode="popLayout">
              {visibleInterpretations.map((id) => (
                <InterpretationCard
                  key={id.toString()}
                  interpretationId={id}
                  onPointClick={setSelectedPoint}
                />
              ))}
            </AnimatePresence>
          </>
        )}
      </div>

      {/* Uncertainty note */}
      <div className="p-3 border-t border-white/5 bg-surface-lighter/30">
        <div className="flex items-start gap-2 text-xs text-primary-500">
          <AlertTriangle size={12} className="flex-shrink-0 mt-0.5 text-amber-400/60" />
          <span>
            Different schools may suggest different points for similar
            presentations. This reflects the plurality of acupressure
            traditions, not error.
          </span>
        </div>
      </div>
    </div>
  );
}
