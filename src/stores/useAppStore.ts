import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type {
  SymptomId,
  SchoolId,
  PointId,
  InterpretationId,
  SubscriptionTier,
  FeatureAccess,
  FREE_TIER_ACCESS,
  PAID_TIER_ACCESS,
} from '../types';

interface SymptomInputState {
  freeText: string;
  selectedClusters: SymptomId[];
  inferredSymptoms: {
    symptomId: SymptomId;
    matchConfidence: number;
    matchedKeyword: string;
  }[];
}

interface SessionState {
  tier: SubscriptionTier;
  hasAcknowledgedDisclaimer: boolean;
  explorationCount: number;
}

interface InterpretationState {
  activeInterpretations: InterpretationId[];
  visibleSchools: SchoolId[];
  hoveredPoint: PointId | null;
  selectedPoint: PointId | null;
  activeDetailTab: 'location' | 'rationale' | 'uncertainty';
}

interface UIState {
  showDisclaimer: boolean;
  showPaywall: boolean;
  showEducationalOverlay: boolean;
  sidebarOpen: boolean;
  currentEducationalTopic: string | null;
}

interface AppState {
  // Session
  session: SessionState;
  setTier: (tier: SubscriptionTier) => void;
  acknowledgeDisclaimer: () => void;
  incrementExplorationCount: () => void;

  // Symptom input
  symptomInput: SymptomInputState;
  setFreeText: (text: string) => void;
  toggleSymptomCluster: (symptomId: SymptomId) => void;
  clearSymptoms: () => void;
  setInferredSymptoms: (symptoms: SymptomInputState['inferredSymptoms']) => void;

  // Interpretations
  interpretation: InterpretationState;
  setActiveInterpretations: (ids: InterpretationId[]) => void;
  toggleSchoolVisibility: (schoolId: SchoolId) => void;
  setHoveredPoint: (pointId: PointId | null) => void;
  setSelectedPoint: (pointId: PointId | null) => void;
  setActiveDetailTab: (tab: InterpretationState['activeDetailTab']) => void;

  // UI
  ui: UIState;
  setShowDisclaimer: (show: boolean) => void;
  setShowPaywall: (show: boolean) => void;
  setShowEducationalOverlay: (show: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  setCurrentEducationalTopic: (topic: string | null) => void;

  // Computed
  getFeatureAccess: () => FeatureAccess;
  canAddMoreSymptoms: () => boolean;
}

const FREE_ACCESS: FeatureAccess = {
  maxSymptomClusters: 2,
  allSchoolsVisible: false,
  detailedRationales: false,
  disagreementAnalysis: false,
  exportEnabled: false,
  comparativeView: false,
};

const PAID_ACCESS: FeatureAccess = {
  maxSymptomClusters: Infinity,
  allSchoolsVisible: true,
  detailedRationales: true,
  disagreementAnalysis: true,
  exportEnabled: true,
  comparativeView: true,
};

export const useAppStore = create<AppState>()(
  subscribeWithSelector((set, get) => ({
    // Initial session state
    session: {
      tier: 'free',
      hasAcknowledgedDisclaimer: false,
      explorationCount: 0,
    },

    setTier: (tier) =>
      set((state) => ({
        session: { ...state.session, tier },
      })),

    acknowledgeDisclaimer: () =>
      set((state) => ({
        session: { ...state.session, hasAcknowledgedDisclaimer: true },
        ui: { ...state.ui, showDisclaimer: false },
      })),

    incrementExplorationCount: () =>
      set((state) => ({
        session: {
          ...state.session,
          explorationCount: state.session.explorationCount + 1,
        },
      })),

    // Initial symptom input state
    symptomInput: {
      freeText: '',
      selectedClusters: [],
      inferredSymptoms: [],
    },

    setFreeText: (text) =>
      set((state) => ({
        symptomInput: { ...state.symptomInput, freeText: text },
      })),

    toggleSymptomCluster: (symptomId) =>
      set((state) => {
        const current = state.symptomInput.selectedClusters;
        const isSelected = current.includes(symptomId);
        const access = get().getFeatureAccess();

        if (!isSelected && current.length >= access.maxSymptomClusters) {
          // Show paywall if trying to exceed limit
          return { ui: { ...state.ui, showPaywall: true } };
        }

        return {
          symptomInput: {
            ...state.symptomInput,
            selectedClusters: isSelected
              ? current.filter((id) => id !== symptomId)
              : [...current, symptomId],
          },
        };
      }),

    clearSymptoms: () =>
      set((state) => ({
        symptomInput: {
          freeText: '',
          selectedClusters: [],
          inferredSymptoms: [],
        },
        interpretation: {
          ...state.interpretation,
          activeInterpretations: [],
          selectedPoint: null,
          hoveredPoint: null,
        },
      })),

    setInferredSymptoms: (symptoms) =>
      set((state) => ({
        symptomInput: { ...state.symptomInput, inferredSymptoms: symptoms },
      })),

    // Initial interpretation state
    interpretation: {
      activeInterpretations: [],
      visibleSchools: ['tcm-classical' as SchoolId, 'tcm-modern' as SchoolId],
      hoveredPoint: null,
      selectedPoint: null,
      activeDetailTab: 'location',
    },

    setActiveInterpretations: (ids) =>
      set((state) => ({
        interpretation: { ...state.interpretation, activeInterpretations: ids },
      })),

    toggleSchoolVisibility: (schoolId) =>
      set((state) => {
        const current = state.interpretation.visibleSchools;
        const isVisible = current.includes(schoolId);
        const access = get().getFeatureAccess();

        // Free tier can only see first school
        if (!isVisible && !access.allSchoolsVisible && current.length >= 1) {
          return { ui: { ...state.ui, showPaywall: true } };
        }

        return {
          interpretation: {
            ...state.interpretation,
            visibleSchools: isVisible
              ? current.filter((id) => id !== schoolId)
              : [...current, schoolId],
          },
        };
      }),

    setHoveredPoint: (pointId) =>
      set((state) => ({
        interpretation: { ...state.interpretation, hoveredPoint: pointId },
      })),

    setSelectedPoint: (pointId) =>
      set((state) => ({
        interpretation: { ...state.interpretation, selectedPoint: pointId },
      })),

    setActiveDetailTab: (tab) =>
      set((state) => ({
        interpretation: { ...state.interpretation, activeDetailTab: tab },
      })),

    // Initial UI state
    ui: {
      showDisclaimer: true,
      showPaywall: false,
      showEducationalOverlay: false,
      sidebarOpen: true,
      currentEducationalTopic: null,
    },

    setShowDisclaimer: (show) =>
      set((state) => ({ ui: { ...state.ui, showDisclaimer: show } })),

    setShowPaywall: (show) =>
      set((state) => ({ ui: { ...state.ui, showPaywall: show } })),

    setShowEducationalOverlay: (show) =>
      set((state) => ({ ui: { ...state.ui, showEducationalOverlay: show } })),

    setSidebarOpen: (open) =>
      set((state) => ({ ui: { ...state.ui, sidebarOpen: open } })),

    setCurrentEducationalTopic: (topic) =>
      set((state) => ({
        ui: {
          ...state.ui,
          currentEducationalTopic: topic,
          showEducationalOverlay: topic !== null,
        },
      })),

    // Computed values
    getFeatureAccess: () => {
      const { tier } = get().session;
      return tier === 'paid' ? PAID_ACCESS : FREE_ACCESS;
    },

    canAddMoreSymptoms: () => {
      const state = get();
      const access = state.getFeatureAccess();
      return state.symptomInput.selectedClusters.length < access.maxSymptomClusters;
    },
  }))
);
