import React, { useMemo, useState } from 'react';
import type { SuggestionResponse, Suggestion, FinalItinerary, SavedSuggestion } from '../types/types';
import { LoaderIcon } from './icons/LoaderIcon';
import { HeartIcon } from './icons/HeartIcon';
import { saveItinerary } from '../services/localStorageService';

type SortConfig = { type: 'default' | 'rating' | 'price'; direction: 'asc' | 'desc' };

interface PulseDisplayProps {
  suggestionsResponse: SuggestionResponse | null;
  isLoading: boolean;
  error: string | null;
  location: { city: string; province: string; };
  selectedSuggestions: Suggestion[];
  setSelectedSuggestions: React.Dispatch<React.SetStateAction<Suggestion[]>>;
  finalItinerary: FinalItinerary | null;
  isBuilding: boolean;
  onBuildItinerary: () => void;
  savedSuggestions: SavedSuggestion[];
  onSaveToggleSuggestion: (suggestion: Suggestion) => void;
  currentRequestSummary: { city: string; categories: string[]; group: string; date: string; };
}

const SuggestionCard: React.FC<{ suggestion: Suggestion; location: { city: string; province: string; }; isSelected: boolean; onSelect: (suggestion: Suggestion) => void; isSaved: boolean; onSaveToggle: (suggestion: Suggestion) => void; }> = ({ suggestion, location, isSelected, onSelect, isSaved, onSaveToggle }) => {
  const regex = /\[(.*?)\]/g;
  const match = regex.exec(suggestion.activity);
  const venueName = match ? match[1] : suggestion.activity;
  const searchQuery = `${venueName}, ${suggestion.address}, ${location.city}`;
  const googleSearchUrl = `http://www.google.com/search?q=${encodeURIComponent(searchQuery)}`;
  return (
    <div className={`p-4 rounded-xl border-2 transition-colors ${isSelected ? 'bg-blue-50 border-blue-500' : 'bg-gray-50 border-gray-200'}`}>
      <div className="flex justify-between items-start gap-4">
        <div className="flex items-start">
          <input type="checkbox" checked={isSelected} onChange={() => onSelect(suggestion)} className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-1 cursor-pointer"/>
          <div className="ml-4 flex-grow">
            <a href={googleSearchUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-600 hover:text-blue-800 hover:underline block">{suggestion.activity.replace(/\[|\]/g, '')}</a>
            <p className="mt-1 text-xs text-gray-500">{suggestion.address}</p>
            <p className="mt-2 text-sm text-gray-600 italic">"{suggestion.why}"</p>
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2 flex-shrink-0">
          {suggestion.googleRating && ( <div className="flex items-center text-sm font-medium text-yellow-600 bg-yellow-100 px-2 py-1 rounded-md"><span className="mr-1">⭐</span>{suggestion.googleRating.toFixed(1)}</div>)}
          <p className="text-sm font-medium text-gray-700 bg-gray-200 px-2 py-1 rounded-md">{suggestion.costDescription}</p>
          <button type="button" onClick={() => onSaveToggle(suggestion)} className={`p-1 rounded-full transition-colors ${isSaved ? 'text-red-500 bg-red-100' : 'text-gray-400 hover:text-red-500 hover:bg-gray-100'}`} aria-label={isSaved ? "Unsave" : "Save"}>
            <HeartIcon className="w-5 h-5" filled={isSaved} />
          </button>
        </div>
      </div>
    </div>
  );
};

const FinalItineraryDisplay: React.FC<{ itinerary: FinalItinerary; currentRequestSummary: PulseDisplayProps['currentRequestSummary']; }> = ({ itinerary, currentRequestSummary }) => {
    const handleSave = () => { saveItinerary(itinerary, currentRequestSummary); alert('Itinerary Saved!'); };
    const handleShare = () => { const shareText = `Check out this itinerary: "${itinerary.title}"...`; navigator.clipboard.writeText(shareText).then(() => alert('Copied to clipboard!')); };
    return (
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border">
            <h2 className="text-2xl font-bold">Your Itinerary: <span className="text-green-600">{itinerary.title}</span></h2>
            <p className="mt-3 text-gray-600">{itinerary.intro}</p>
            <div className="mt-4 text-xs text-gray-500 uppercase"><span>{currentRequestSummary.city}</span> &bull; <span>{currentRequestSummary.date}</span></div>
            <div className="mt-6 space-y-6 border-l-2 border-green-300 ml-2">
                {itinerary.steps.map((step, index) => (
                    <div key={index} className="relative pl-8">
                        <div className="absolute left-[-11px] top-1 h-5 w-5 bg-green-600 rounded-full border-4 border-white"></div>
                        <p className="font-semibold text-green-700">{step.sequence}</p>
                        <p className="mt-1 font-medium">{step.activity.replace(/\[|\]/g, '')}</p>
                        <p className="mt-1 text-sm text-gray-500">{step.address}</p>
                        {step.travelInfo && <p className="mt-2 text-xs font-semibold uppercase">{step.travelInfo}</p>}
                    </div>
                ))}
            </div>
            <div className="mt-8 flex justify-end space-x-4">
                <button onClick={handleSave} className="flex items-center bg-blue-500 text-white font-bold py-2 px-4 rounded-lg">Save</button>
                <button onClick={handleShare} className="flex items-center bg-gray-300 font-bold py-2 px-4 rounded-lg">Share</button>
            </div>
        </div>
    );
};

const SortControls: React.FC<{ sortConfig: SortConfig; setSortConfig: (config: SortConfig) => void; }> = ({ sortConfig, setSortConfig }) => {
  const buttonStyle = "px-4 py-2 text-sm font-medium rounded-md transition-colors flex items-center";
  const activeStyle = "bg-blue-600 text-white";
  const inactiveStyle = "bg-gray-200 text-gray-700 hover:bg-gray-300";
  const handleSort = (type: 'price' | 'rating') => { let newDirection: 'asc' | 'desc' = type === 'price' ? 'asc' : 'desc'; if (sortConfig.type === type) { newDirection = sortConfig.direction === 'asc' ? 'desc' : 'asc'; } setSortConfig({ type, direction: newDirection }); };
  const SortArrow = ({ type }: { type: 'price' | 'rating' }) => { if (sortConfig.type !== type) return null; return <span className="ml-2">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>; };
  return (
    <div className="mb-4 flex items-center space-x-2">
      <span className="text-sm font-medium text-gray-600">Sort by:</span>
      <button onClick={() => setSortConfig({ type: 'default', direction: 'asc' })} className={`${buttonStyle} ${sortConfig.type === 'default' ? activeStyle : inactiveStyle}`}>Default</button>
      <button onClick={() => handleSort('price')} className={`${buttonStyle} ${sortConfig.type === 'price' ? activeStyle : inactiveStyle}`}>Price <SortArrow type="price" /></button>
      <button onClick={() => handleSort('rating')} className={`${buttonStyle} ${sortConfig.type === 'rating' ? activeStyle : inactiveStyle}`}>Rating <SortArrow type="rating" /></button>
    </div>
  );
};

const PulseDisplay: React.FC<PulseDisplayProps> = ({ suggestionsResponse, isLoading, error, location, selectedSuggestions, setSelectedSuggestions, finalItinerary, isBuilding, onBuildItinerary, savedSuggestions, onSaveToggleSuggestion, currentRequestSummary }) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ type: 'default', direction: 'asc' });
  const handleSelectSuggestion = (suggestion: Suggestion) => { setSelectedSuggestions(prev => prev.find(s => s.id === suggestion.id) ? prev.filter(s => s.id !== suggestion.id) : [...prev, suggestion]); };

  const sortedSuggestions = useMemo(() => {
    if (!suggestionsResponse?.suggestions) return [];
    const copy = [...suggestionsResponse.suggestions];
    const { type, direction } = sortConfig;
    if (type === 'rating') { copy.sort((a, b) => (b.googleRating ?? 0) - (a.googleRating ?? 0)); if (direction === 'asc') return copy.reverse(); }
    if (type === 'price') { copy.sort((a, b) => a.costLevel - b.costLevel); if (direction === 'desc') return copy.reverse(); }
    return copy;
  }, [suggestionsResponse, sortConfig]);

  if (isLoading) { return ( <div className="flex flex-col items-center justify-center p-8 text-center"><LoaderIcon className="w-12 h-12 animate-spin text-blue-600" /><p className="mt-4">Generating...</p></div>); }
  if (error) { return ( <div className="bg-red-50 p-4"><p>{error}</p></div>); }
  if (finalItinerary) { return <FinalItineraryDisplay itinerary={finalItinerary} currentRequestSummary={currentRequestSummary} />; }
  if (!suggestionsResponse) { return ( <div className="text-center p-8"><p>Fill out the form to get started!</p></div>); }

  return (
    <div className="bg-white p-6 rounded-2xl">
        <h2>{suggestionsResponse.title}</h2>
        <p>Select 2 or more to build an itinerary.</p>
        <div className="mt-6"><SortControls sortConfig={sortConfig} setSortConfig={setSortConfig} /></div>
        <div className="mt-4 space-y-4">
            {sortedSuggestions.map((suggestion) => ( <SuggestionCard key={suggestion.id} suggestion={suggestion} location={location} isSelected={selectedSuggestions.some(s => s.id === suggestion.id)} onSelect={handleSelectSuggestion} isSaved={savedSuggestions.some(s => s.id === suggestion.id)} onSaveToggle={onSaveToggleSuggestion}/>))}
        </div>
        {selectedSuggestions.length > 1 && ( <div className="mt-8"><button onClick={onBuildItinerary} disabled={isBuilding} className="w-full">{isBuilding ? 'Building...' : `Build Itinerary (${selectedSuggestions.length})`}</button></div>)}
    </div>
  );
};
export default PulseDisplay;