import React, { useState } from 'react';
import type { SavedSuggestion, SavedItinerary } from '../types/types';

interface SavedPlacesModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedSuggestions: SavedSuggestion[];
  savedItineraries: SavedItinerary[];
  onRemoveSuggestion: (id: string) => void;
  onRemoveItinerary: (id: string) => void;
}

export const SavedPlacesModal: React.FC<SavedPlacesModalProps> = ({ isOpen, onClose, savedSuggestions, savedItineraries, onRemoveSuggestion, onRemoveItinerary, }) => {
  const [activeTab, setActiveTab] = useState<'suggestions' | 'itineraries'>('suggestions');
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <header className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">My Saved Places</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800 text-3xl">&times;</button>
        </header>
        <div className="border-b"><nav className="flex space-x-4 p-4">
            <button onClick={() => setActiveTab('suggestions')} className={`px-3 py-2 text-sm font-medium rounded-md ${activeTab === 'suggestions' ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-700'}`}>Suggestions ({savedSuggestions.length})</button>
            <button onClick={() => setActiveTab('itineraries')} className={`px-3 py-2 text-sm font-medium rounded-md ${activeTab === 'itineraries' ? 'bg-green-100 text-green-700' : 'text-gray-500 hover:text-gray-700'}`}>Itineraries ({savedItineraries.length})</button>
        </nav></div>
        <main className="p-6 overflow-y-auto">
          {activeTab === 'suggestions' && ( <div className="space-y-4">
              {savedSuggestions.length === 0 ? <p className="text-gray-500">You haven't saved any suggestions yet.</p> :
                savedSuggestions.map(s => ( <div key={s.id} className="bg-gray-50 p-3 rounded-lg flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-blue-700">{s.activity.replace(/\[|\]/g, '')}</p>
                      <p className="text-xs text-gray-500">{s.address}</p>
                    </div>
                    <button onClick={() => onRemoveSuggestion(s.id)} className="text-xs text-red-500 hover:text-red-700 font-semibold">Remove</button>
                  </div>))}
            </div>)}
          {activeTab === 'itineraries' && ( <div className="space-y-4">
              {savedItineraries.length === 0 ? <p className="text-gray-500">You haven't saved any itineraries yet.</p> :
                savedItineraries.map(i => ( <div key={i.id} className="bg-gray-50 p-3 rounded-lg flex justify-between items-start">
                    <div>
                      <p className="font-semibold text-green-700">{i.title}</p>
                      <p className="text-xs text-gray-500">{i.requestSummary.city} | {i.requestSummary.date}</p>
                    </div>
                    <button onClick={() => onRemoveItinerary(i.id)} className="text-xs text-red-500 hover:text-red-700 font-semibold">Remove</button>
                  </div>))}
            </div>)}
        </main>
      </div>
    </div>
  );
};