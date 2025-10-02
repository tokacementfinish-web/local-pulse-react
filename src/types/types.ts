export interface PulseRequest {
  group: string;
  categories: string[];
  city: string;
  province: string;
  country: string;
  isSerendipityMode: boolean;
  maxSpend: number;
  startTime: string;
  endTime: string;
  date: Date;
  budget: string;
}

export interface Category { name: string; emoji: string; }
export interface CategoryGroup { [groupName: string]: Category[]; }

export interface Suggestion {
  id: string;
  activity: string;
  why: string;
  costDescription: string;
  address: string;
  googleRating: number | null;
  costLevel: 1 | 2 | 3 | 4;
}

export interface SuggestionResponse {
  title: string;
  suggestions: Suggestion[];
  currencySymbol: string;
}

export interface ItineraryStep {
  sequence: string;
  activity: string;
  address: string;
  travelInfo: string;
}

export interface FinalItinerary {
  id: string;
  title: string;
  intro: string;
  steps: ItineraryStep[];
}

export interface SavedSuggestion extends Suggestion {
  savedAt: string;
}

export interface SavedItinerary extends FinalItinerary {
  savedAt: string;
  requestSummary: {
    city: string;
    categories: string[];
    group: string;
    date: string;
  };
}