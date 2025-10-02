// File: src/services/localStorageService.ts
import type { SavedSuggestion, SavedItinerary, Suggestion, FinalItinerary } from '../types/types';

const SUGGESTIONS_KEY = 'localPulse_savedSuggestions';
const ITINERARIES_KEY = 'localPulse_savedItineraries';

export const getSavedSuggestions = (): SavedSuggestion[] => {
  try {
    const json = localStorage.getItem(SUGGESTIONS_KEY);
    return json ? JSON.parse(json) : [];
  } catch (e) { return []; }
};

export const saveSuggestion = (suggestion: Suggestion) => {
  const all = getSavedSuggestions();
  const newSavedSuggestion: SavedSuggestion = {
    ...suggestion,
    savedAt: new Date().toISOString()
  };
  const newSuggestions = [...all, newSavedSuggestion];
  localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(newSuggestions));
};

export const removeSuggestion = (suggestionId: string) => {
  const all = getSavedSuggestions();
  const newSuggestions = all.filter(s => s.id !== suggestionId);
  localStorage.setItem(SUGGESTIONS_KEY, JSON.stringify(newSuggestions));
};

export const getSavedItineraries = (): SavedItinerary[] => {
  try {
    const json = localStorage.getItem(ITINERARIES_KEY);
    return json ? JSON.parse(json) : [];
  } catch (e) { return []; }
};

export const saveItinerary = (itinerary: FinalItinerary, requestSummary: SavedItinerary['requestSummary']) => {
  const all = getSavedItineraries();
  const newSavedItinerary: SavedItinerary = {
    ...itinerary,
    id: `${itinerary.title}-${Date.now()}`,
    savedAt: new Date().toISOString(),
    requestSummary: requestSummary,
  };
  const newItineraries = [...all, newSavedItinerary];
  localStorage.setItem(ITINERARIES_KEY, JSON.stringify(newItineraries));
};

export const removeItinerary = (itineraryId: string) => {
  const all = getSavedItineraries();
  const newItineraries = all.filter(i => i.id !== itineraryId);
  localStorage.setItem(ITINERARIES_KEY, JSON.stringify(newItineraries));
};