import React, { useState, useCallback, useEffect } from 'react';
import type { PulseRequest, SuggestionResponse, Suggestion, FinalItinerary, SavedSuggestion, SavedItinerary } from './types/types';
import { generateSuggestions, buildItinerary } from './services/openaiService';
import { getSavedSuggestions, saveSuggestion, removeSuggestion, getSavedItineraries, removeItinerary } from './services/localStorageService';
import PulseForm from './components/PulseForm';
import PulseDisplay from './components/PulseDisplay';
import { SavedPlacesModal } from './components/SavedPlacesModal';
import { BUDGET_OPTIONS, GROUP_OPTIONS, CATEGORY_GROUPS } from './constants';

const App: React.FC = () => {
  const [formData, setFormData] = useState<PulseRequest>({
    country: 'CA', province: 'ON', city: 'Toronto', group: '2-3 Friends', categories: ['Restaurant', 'Coffee & Boba'], budget: '$$', date: new Date(), isSerendipityMode: false, maxSpend: 100, startTime: '14:00', endTime: '21:00'
  });
  
  const [suggestionsResponse, setSuggestionsResponse] = useState<SuggestionResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedSuggestions, setSelectedSuggestions] = useState<Suggestion[]>([]);
  const [finalItinerary, setFinalItinerary] = useState<FinalItinerary | null>(null);
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const [savedSuggestions, setSavedSuggestions] = useState<SavedSuggestion[]>([]);
  const [savedItineraries, setSavedItineraries] = useState<SavedItinerary[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setSavedSuggestions(getSavedSuggestions());
    setSavedItineraries(getSavedItineraries());
  }, []);

  const handleGenerateSuggestions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setSuggestionsResponse(null);
    setSelectedSuggestions([]);
    setFinalItinerary(null);
    try {
      const response = await generateSuggestions(formData);
      setSuggestionsResponse(response);
    } catch (err) {
      setError('Sorry, I couldn\'t generate suggestions now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  const handleBuildItinerary = useCallback(async () => {
    if (selectedSuggestions.length < 2) {
      setError("Please select at least 2 places to build an itinerary.");
      return;
    }
    setIsBuilding(true);
    setError(null);
    try {
      const response = await buildItinerary(formData, selectedSuggestions);
      setFinalItinerary(response);
    } catch (err) {
      setError("Sorry, I couldn't build the final itinerary.");
    } finally {
      setIsBuilding(false);
    }
  }, [formData, selectedSuggestions]);

  const handleSaveToggleSuggestion = useCallback((suggestion: Suggestion) => {
    const savedItem = savedSuggestions.find(s => s.id === suggestion.id);
    if (savedItem) {
      removeSuggestion(savedItem.id);
    } else {
      saveSuggestion(suggestion);
    }
    setSavedSuggestions(getSavedSuggestions());
  }, [savedSuggestions]);

  const handleRemoveSuggestion = (id: string) => {
    removeSuggestion(id);
    setSavedSuggestions(getSavedSuggestions());
  };

  const handleRemoveItinerary = (id: string) => {
    removeItinerary(id);
    setSavedItineraries(getSavedItineraries());
  };
  
  const currentRequestSummary = {
    city: formData.city,
    categories: formData.categories,
    group: formData.group,
    date: formData.date.toDateString(),
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 antialiased">
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-3xl mx-auto">
          <header className="text-center mb-10 relative">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">
              LocalPulse <span className="text-blue-600">{formData.city || 'Discovery'}</span>
            </h1>
            <p className="mt-3 text-lg text-gray-600">
              Your AI guide for spontaneous adventures.
            </p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="absolute top-0 right-0 bg-white border border-gray-300 text-gray-700 font-semibold py-2 px-4 rounded-lg hover:bg-gray-100 transition-colors"
            >
              My Saved Places
            </button>
          </header>

          <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-200">
            <PulseForm
              formData={formData}
              setFormData={setFormData}
              onSubmit={handleGenerateSuggestions}
              isLoading={isLoading}
              groupOptions={GROUP_OPTIONS}
              categoryGroups={CATEGORY_GROUPS}
              budgetOptions={BUDGET_OPTIONS}
            />
          </div>

          <div className="mt-8">
            <PulseDisplay 
              suggestionsResponse={suggestionsResponse} 
              isLoading={isLoading} error={error}
              location={{ city: formData.city, province: formData.province }}
              selectedSuggestions={selectedSuggestions}
              setSelectedSuggestions={setSelectedSuggestions}
              finalItinerary={finalItinerary}
              isBuilding={isBuilding}
              onBuildItinerary={handleBuildItinerary}
              savedSuggestions={savedSuggestions}
              onSaveToggleSuggestion={handleSaveToggleSuggestion}
              currentRequestSummary={currentRequestSummary}
            />
          </div>
          
          <footer className="text-center mt-12 text-sm text-gray-500">
            <p>© {new Date().getFullYear()} LocalPulse. Powered by OpenAI.</p>
          </footer>
        </div>
      </main>

      <SavedPlacesModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        savedSuggestions={savedSuggestions}
        savedItineraries={savedItineraries}
        onRemoveSuggestion={handleRemoveSuggestion}
        onRemoveItinerary={handleRemoveItinerary}
      />
    </div>
  );
};
export default App;