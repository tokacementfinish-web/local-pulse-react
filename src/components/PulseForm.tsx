import React, { useState, useEffect, useMemo } from 'react';
import type { PulseRequest, Category, CategoryGroup } from '../types/types';
import { SparklesIcon } from './icons/SparklesIcon';
import { Country, State, City } from 'country-state-city';
import type { ICountry, IState, ICity } from 'country-state-city';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

interface PulseFormProps {
  formData: PulseRequest;
  setFormData: React.Dispatch<React.SetStateAction<PulseRequest>>;
  onSubmit: () => void;
  isLoading: boolean;
  groupOptions: string[];
  categoryGroups: CategoryGroup;
  budgetOptions: string[];
}

const FormSelect: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: { value: string, label: string }[]; id: string; disabled?: boolean; }> = ({ label, value, onChange, options, id, disabled = false }) => (
  <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <select id={id} value={value} onChange={onChange} disabled={disabled} className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 disabled:bg-gray-200">
          <option value="">{`Select ${label}...`}</option>
          {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
  </div>
);

const BudgetSelector: React.FC<{ value: string; onChange: (value: string) => void; options: string[]; }> = ({ value, onChange, options }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Budget</label>
        <div className="flex items-center space-x-2 bg-gray-100 p-1 rounded-lg">
            {options.map(option => ( <button key={option} type="button" onClick={() => onChange(option)} className={`w-full text-center py-2 px-4 rounded-md text-sm font-semibold transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${value === option ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:bg-gray-200'}`}>{option}</button>))}
        </div>
    </div>
);

const CategoryDropdown: React.FC<{ title: string; items: Category[]; selected: string[]; onChange: (name: string) => void; }> = ({ title, items, selected, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const selectedCount = items.filter(item => selected.includes(item.name)).length;
  return (
    <div className="relative">
      <button type="button" onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center text-left p-2.5 bg-gray-50 border border-gray-300 rounded-lg text-sm">
        <span>{title} {selectedCount > 0 && `(${selectedCount})`}</span>
        <span className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>▼</span>
      </button>
      {isOpen && ( <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {items.map(item => ( <label key={item.name} className="flex items-center p-2 hover:bg-gray-100 cursor-pointer">
              <input type="checkbox" checked={selected.includes(item.name)} onChange={() => onChange(item.name)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
              <span className="ml-3 text-sm text-gray-700">{item.emoji} {item.name}</span>
            </label>))}
        </div>)}
    </div>
  );
};

const GroupedCategorySelector: React.FC<{ groups: CategoryGroup; selected: string[]; onChange: (name: string) => void; }> = ({ groups, selected, onChange }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">Select Categories</label>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {Object.entries(groups).map(([groupName, categories]) => ( <CategoryDropdown key={groupName} title={groupName} items={categories} selected={selected} onChange={onChange}/>))}
    </div>
  </div>
);

const SerendipityToggle: React.FC<{ isEnabled: boolean; onToggle: () => void; }> = ({ isEnabled, onToggle }) => (
  <div className="p-4 bg-blue-50 rounded-lg flex items-center justify-between border border-blue-200">
    <div>
      <h3 className="font-semibold text-blue-800">✨ Serendipity Mode</h3>
      <p className="text-sm text-blue-600">Use real-time context for more spontaneous suggestions.</p>
    </div>
    <button type="button" onClick={onToggle} className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${isEnabled ? 'bg-blue-600' : 'bg-gray-300'}`}>
      <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-200 ease-in-out ${isEnabled ? 'translate-x-6' : 'translate-x-1'}`}/>
    </button>
  </div>
);

const PulseForm: React.FC<PulseFormProps> = ({ formData, setFormData, onSubmit, isLoading, groupOptions, categoryGroups, budgetOptions, }) => {
    const [countries, setCountries] = useState<ICountry[]>([]);
    const [states, setStates] = useState<IState[]>([]);
    const [cities, setCities] = useState<ICity[]>([]);

    useEffect(() => { setCountries(Country.getAllCountries()); }, []);
    useEffect(() => { setStates(State.getStatesOfCountry(formData.country) ?? []); }, [formData.country]);
    useEffect(() => { setCities(City.getCitiesOfState(formData.country, formData.province) ?? []); }, [formData.country, formData.province]);

    const countryOptions = useMemo(() => countries.map(c => ({ value: c.isoCode, label: c.name })), [countries]);
    const stateOptions = useMemo(() => states.map(s => ({ value: s.isoCode, label: s.name })), [states]);
    const cityOptions = useMemo(() => cities.map(c => ({ value: c.name, label: c.name })), [cities]);
    
    const handleInputChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { id, value } = e.target;
        if (id === 'country') { setFormData(prev => ({ ...prev, country: value, province: '', city: '' }));
        } else if (id === 'province') { setFormData(prev => ({ ...prev, province: value, city: '' }));
        } else { setFormData(prev => ({ ...prev, [id]: value })); }
    };

    const handleBudgetChange = (value: string) => { setFormData(prev => ({ ...prev, budget: value })); };
    const handleCategoryChange = (name: string) => { setFormData(prev => { const newCategories = prev.categories.includes(name) ? prev.categories.filter(c => c !== name) : [...prev.categories, name]; return { ...prev, categories: newCategories }; }); };
    const handleDateChange = (date: Date | null) => { if (date) { setFormData(prev => ({ ...prev, date: date })); } };
    const handleSerendipityToggle = () => { setFormData(prev => ({ ...prev, isSerendipityMode: !prev.isSerendipityMode })); };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <FormSelect id="country" label="Country" value={formData.country} onChange={handleInputChange} options={countryOptions} />
        <FormSelect id="province" label="Province / State" value={formData.province} onChange={handleInputChange} options={stateOptions} disabled={!formData.country} />
        <FormSelect id="city" label="City" value={formData.city} onChange={handleInputChange} options={cityOptions} disabled={!formData.province} />
      </div>
      
      <div className="mt-6"><GroupedCategorySelector groups={categoryGroups} selected={formData.categories} onChange={handleCategoryChange} /></div>
      <div className="mt-6"><SerendipityToggle isEnabled={formData.isSerendipityMode} onToggle={handleSerendipityToggle} /></div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-6">
        <FormSelect id="group" label="Group" value={formData.group} onChange={handleInputChange} options={groupOptions.map(o => ({ value: o, label: o }))} />
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <DatePicker id="date" selected={formData.date} onChange={handleDateChange} dateFormat="MMMM d, yyyy" className="w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5"/>
        </div>
        <div className="sm:col-span-2"><BudgetSelector value={formData.budget} onChange={handleBudgetChange} options={budgetOptions} /></div>
      </div>

      <div className="mt-8">
        <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold py-3 px-4 rounded-lg">
          {isLoading ? 'Generating...' : <><SparklesIcon className="w-5 h-5 mr-2" /> Generate Pulse</>}
        </button>
      </div>
    </form>
  );
};
export default PulseForm;