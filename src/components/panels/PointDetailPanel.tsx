/**
 * Point Detail Panel
 *
 * Shows detailed information about a selected acupressure point.
 * Includes location, rationales, and uncertainty notes.
 */

import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  BookOpen,
  AlertTriangle,
  X,
  ChevronRight,
  Info,
} from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';
import { useViewportStore } from '../../stores/useViewportStore';
import {
  getPoint,
  getInterpretation,
  getSchool,
} from '../../utils/interpretationEngine';

type TabId = 'location' | 'rationale' | 'uncertainty';

const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'location', label: 'Location', icon: <MapPin size={14} /> },
  { id: 'rationale', label: 'Rationale', icon: <BookOpen size={14} /> },
  { id: 'uncertainty', label: 'Uncertainty', icon: <AlertTriangle size={14} /> },
];

export function PointDetailPanel() {
  const selectedPoint = useAppStore((s) => s.interpretation.selectedPoint);
  const activeTab = useAppStore((s) => s.interpretation.activeDetailTab);
  const activeInterpretations = useAppStore(
    (s) => s.interpretation.activeInterpretations
  );
  const visibleSchools = useAppStore((s) => s.interpretation.visibleSchools);
  const setSelectedPoint = useAppStore((s) => s.setSelectedPoint);
  const setActiveDetailTab = useAppStore((s) => s.setActiveDetailTab);
  const focusOnRegion = useViewportStore((s) => s.focusOnRegion);

  const point = selectedPoint ? getPoint(selectedPoint) : null;

  // Get interpretations that include this point
  const relevantInterpretations = useMemo(() => {
    if (!selectedPoint) return [];

    return activeInterpretations
      .map((id) => {
        const interp = getInterpretation(id);
        if (!interp) return null;
        if (!visibleSchools.some((s) => s.toString() === interp.schoolId)) return null;

        const pointMapping = interp.pointMappings.find(
          (pm) => pm.pointId === selectedPoint.toString()
        );
        if (!pointMapping) return null;

        return { interpretation: interp, pointMapping };
      })
      .filter(Boolean);
  }, [selectedPoint, activeInterpretations, visibleSchools]);

  if (!selectedPoint || !point) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-6">
        <div className="w-12 h-12 rounded-full bg-surface-lighter flex items-center justify-center mb-3">
          <Info size={24} className="text-primary-500" />
        </div>
        <p className="text-sm text-primary-400 mb-1">No point selected</p>
        <p className="text-xs text-primary-500">
          Click on a point in the 3D view to see its details.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col h-full"
    >
      {/* Header */}
      <div className="p-4 border-b border-white/5">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold text-white">
                {point.names.code}
              </span>
              <span className="text-sm text-primary-400">
                {point.names.primary}
              </span>
            </div>
            {point.names.chinese && (
              <div className="text-sm text-primary-500 mt-0.5">
                {point.names.chinese}
              </div>
            )}
          </div>
          <button
            onClick={() => setSelectedPoint(null)}
            className="p-1.5 rounded-lg hover:bg-white/5 text-primary-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Alternative names */}
        {point.names.alternates.length > 0 && (
          <div className="mt-2 text-xs text-primary-500">
            Also known as: {point.names.alternates.join(', ')}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveDetailTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs transition-colors border-b-2 ${
              activeTab === tab.id
                ? 'border-accent text-white'
                : 'border-transparent text-primary-400 hover:text-primary-300'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-4">
        <AnimatePresence mode="wait">
          {activeTab === 'location' && (
            <motion.div
              key="location"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
            >
              {/* Region */}
              <div className="mb-4">
                <div className="text-xs text-primary-500 mb-1">Body Region</div>
                <button
                  onClick={() => focusOnRegion(point.location.region)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-surface-lighter rounded-lg text-sm text-primary-300 hover:text-white hover:bg-surface transition-colors"
                >
                  <MapPin size={14} />
                  {point.location.region.replace('_', ' ')}
                  <ChevronRight size={12} />
                </button>
              </div>

              {/* Anatomical description */}
              <div className="mb-4">
                <div className="text-xs text-primary-500 mb-1">
                  Anatomical Location
                </div>
                <p className="text-sm text-primary-300 leading-relaxed">
                  {point.location.anatomicalDescription}
                </p>
              </div>

              {/* Locating method */}
              <div className="mb-4">
                <div className="text-xs text-primary-500 mb-1">
                  How to Locate
                </div>
                <p className="text-sm text-primary-300 leading-relaxed">
                  {point.location.locatingMethod}
                </p>
              </div>

              {/* Traditional attributes */}
              {point.traditionalAttributes.element && (
                <div className="mb-4">
                  <div className="text-xs text-primary-500 mb-1">
                    Five Element Association
                  </div>
                  <span className="inline-block px-2 py-1 bg-surface-lighter rounded text-sm text-primary-300 capitalize">
                    {point.traditionalAttributes.element}
                  </span>
                </div>
              )}

              {point.traditionalAttributes.pointType && (
                <div>
                  <div className="text-xs text-primary-500 mb-1">Point Type</div>
                  <span className="inline-block px-2 py-1 bg-surface-lighter rounded text-sm text-primary-300 capitalize">
                    {point.traditionalAttributes.pointType}
                  </span>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'rationale' && (
            <motion.div
              key="rationale"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
            >
              {relevantInterpretations.length === 0 ? (
                <p className="text-sm text-primary-400">
                  No active interpretations include this point.
                </p>
              ) : (
                <div className="space-y-4">
                  {relevantInterpretations.map(({ interpretation, pointMapping }) => {
                    const school = getSchool(interpretation!.schoolId);
                    return (
                      <div
                        key={interpretation!.id}
                        className="glass-panel p-3"
                      >
                        {/* School header */}
                        <div className="flex items-center gap-2 mb-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: school?.displayColor }}
                          />
                          <span className="text-xs font-medium text-white">
                            {school?.name}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] ${
                              pointMapping!.role === 'primary'
                                ? 'bg-accent/20 text-accent-light'
                                : 'bg-surface-lighter text-primary-400'
                            }`}
                          >
                            {pointMapping!.role}
                          </span>
                        </div>

                        {/* Rationale */}
                        <p className="text-sm text-primary-300 leading-relaxed mb-2">
                          {pointMapping!.rationale}
                        </p>

                        {/* Confidence */}
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-primary-500">Confidence:</span>
                          <div className="w-24 confidence-bar">
                            <div
                              className={`confidence-bar-fill ${
                                pointMapping!.confidence.value >= 0.8
                                  ? 'bg-confidence-high'
                                  : pointMapping!.confidence.value >= 0.5
                                  ? 'bg-confidence-medium'
                                  : 'bg-confidence-low'
                              }`}
                              style={{
                                width: `${pointMapping!.confidence.value * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-primary-400">
                            {Math.round(pointMapping!.confidence.value * 100)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'uncertainty' && (
            <motion.div
              key="uncertainty"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
            >
              {/* Cautions */}
              {point.cautions.general.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center gap-1.5 text-xs text-amber-400 mb-2">
                    <AlertTriangle size={12} />
                    <span>Important Notes</span>
                  </div>
                  <ul className="space-y-1">
                    {point.cautions.general.map((caution, i) => (
                      <li
                        key={i}
                        className="text-sm text-primary-300 flex items-start gap-2"
                      >
                        <span className="text-primary-500">•</span>
                        {caution}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Pregnancy note */}
              {point.cautions.pregnancy && (
                <div className="mb-4 p-3 bg-amber-500/10 rounded-lg border border-amber-500/20">
                  <div className="text-xs font-medium text-amber-400 mb-1">
                    Pregnancy Consideration
                  </div>
                  <p className="text-sm text-amber-200/80">
                    {point.cautions.pregnancy}
                  </p>
                </div>
              )}

              {/* School-specific variations */}
              {point.traditionalAttributes.schoolSpecificAttributes.length > 0 && (
                <div className="mb-4">
                  <div className="text-xs text-primary-500 mb-2">
                    Tradition-Specific Variations
                  </div>
                  <div className="space-y-2">
                    {point.traditionalAttributes.schoolSpecificAttributes.map(
                      (attr, i) => {
                        const school = getSchool(attr.schoolId);
                        return (
                          <div
                            key={i}
                            className="p-2 bg-surface-lighter rounded-lg"
                          >
                            <div className="flex items-center gap-1.5 mb-1">
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: school?.displayColor }}
                              />
                              <span className="text-xs text-primary-400">
                                {school?.name}
                              </span>
                            </div>
                            {Object.entries(attr.attributes).map(([key, val]) => (
                              <div key={key} className="text-xs text-primary-300">
                                <span className="text-primary-500">{key}:</span>{' '}
                                {val}
                              </div>
                            ))}
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>
              )}

              {/* Educational disclaimer */}
              <div className="p-3 bg-surface-lighter/50 rounded-lg border border-white/5">
                <div className="text-xs text-primary-400 leading-relaxed">
                  <strong className="text-primary-300">
                    Educational Context:
                  </strong>{' '}
                  Point descriptions and associations reflect documented
                  traditional knowledge from various schools. Confidence levels
                  indicate documentation strength, not therapeutic efficacy.
                  This information is for educational exploration only.
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Contraindications footer */}
      {point.cautions.contraindications.length > 0 && (
        <div className="p-3 border-t border-white/5 bg-red-500/5">
          <div className="text-xs text-red-400">
            {point.cautions.contraindications.join(' • ')}
          </div>
        </div>
      )}
    </motion.div>
  );
}
