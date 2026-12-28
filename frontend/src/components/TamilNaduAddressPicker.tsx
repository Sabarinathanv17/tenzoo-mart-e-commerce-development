import React, { useState, useEffect } from 'react';
import { Address } from '../types';
import { 
  TAMIL_NADU_DISTRICTS, 
  TAMIL_NADU_STATE, 
  DEFAULT_COUNTRY, 
  TNDistrict,
  getDistrictByName 
} from '../data/tamilnaduLocations';
import { FiMapPin, FiCheckCircle, FiCompass, FiSearch, FiHome } from 'react-icons/fi';

interface TamilNaduAddressPickerProps {
  value: Address;
  onChange: (updated: Address) => void;
  className?: string;
  theme?: 'emerald' | 'orange';
}

export default function TamilNaduAddressPicker({
  value,
  onChange,
  className = '',
  theme = 'emerald'
}: TamilNaduAddressPickerProps) {
  const [selectedDistrictName, setSelectedDistrictName] = useState<string>(() => {
    if (value.city) {
      const match = getDistrictByName(value.city);
      if (match) return match.name;
    }
    return 'Chennai';
  });

  const [districtSearch, setDistrictSearch] = useState('');
  const [showDistrictList, setShowDistrictList] = useState(false);

  const selectedDistrict: TNDistrict | undefined = TAMIL_NADU_DISTRICTS.find(
    d => d.name === selectedDistrictName
  ) || TAMIL_NADU_DISTRICTS[0];

  // Keep state locked to Tamil Nadu and country to India
  useEffect(() => {
    if (value.state !== TAMIL_NADU_STATE || value.country !== DEFAULT_COUNTRY) {
      onChange({
        ...value,
        state: TAMIL_NADU_STATE,
        country: DEFAULT_COUNTRY,
        city: value.city || selectedDistrict.name,
        zipCode: value.zipCode || selectedDistrict.defaultPincode
      });
    }
  }, []);

  const handleDistrictChange = (district: TNDistrict) => {
    setSelectedDistrictName(district.name);
    setShowDistrictList(false);
    setDistrictSearch('');

    onChange({
      ...value,
      city: district.name,
      state: TAMIL_NADU_STATE,
      country: DEFAULT_COUNTRY,
      zipCode: district.defaultPincode
    });
  };

  const handleAreaQuickPick = (area: string) => {
    const newStreet = value.street 
      ? (value.street.includes(area) ? value.street : `${area}, ${value.street}`)
      : area;

    onChange({
      ...value,
      street: newStreet,
      city: selectedDistrict.name,
      state: TAMIL_NADU_STATE,
      country: DEFAULT_COUNTRY
    });
  };

  const filteredDistricts = TAMIL_NADU_DISTRICTS.filter(d => 
    d.name.toLowerCase().includes(districtSearch.toLowerCase()) ||
    d.headquarters.toLowerCase().includes(districtSearch.toLowerCase()) ||
    d.code.toLowerCase().includes(districtSearch.toLowerCase())
  );

  const ringFocus = theme === 'emerald' 
    ? 'focus:ring-emerald-500 focus:border-emerald-500' 
    : 'focus:ring-orange-500 focus:border-orange-500';

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Tamil Nadu Exclusive Badge */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200">
        <div className="flex items-center gap-2">
          <span className="text-xl">🌴</span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Tamil Nadu Express Network
              </span>
              <span className="text-[10px] bg-emerald-600 text-white font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                38 Districts Covered
              </span>
            </div>
            <p className="text-[11px] text-emerald-700">
              Only Tamil Nadu delivery addresses are accepted for 10-Min / Same Day Fresh Delivery.
            </p>
          </div>
        </div>
        <FiCheckCircle className="text-emerald-600 w-5 h-5 flex-shrink-0" />
      </div>

      {/* District Selector (38 Districts of Tamil Nadu) */}
      <div className="relative">
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <FiMapPin className="text-emerald-600 w-3.5 h-3.5" />
            Tamil Nadu District * (38 Districts)
          </span>
          <span className="text-[10px] font-semibold text-emerald-600">
            Selected: {selectedDistrict.name} ({selectedDistrict.code})
          </span>
        </label>

        {/* Dropdown button / selector */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDistrictList(!showDistrictList)}
            className="w-full flex items-center justify-between bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-900 text-left hover:border-emerald-500 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <div className="flex items-center gap-2 truncate">
              <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs flex-shrink-0">
                {selectedDistrict.code}
              </span>
              <span className="truncate">
                {selectedDistrict.name} <span className="text-xs text-gray-500 font-normal">({selectedDistrict.headquarters} HQ)</span>
              </span>
            </div>
            <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded-md ml-2 flex-shrink-0">
              Change District ▾
            </span>
          </button>

          {/* District Selector Modal / Dropdown */}
          {showDistrictList && (
            <div className="absolute top-full left-0 right-0 z-30 mt-1.5 bg-white border border-gray-200 rounded-2xl shadow-2xl overflow-hidden animate-fadeIn">
              <div className="p-3 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
                <FiSearch className="text-gray-400 w-4 h-4 ml-1" />
                <input
                  type="text"
                  value={districtSearch}
                  onChange={(e) => setDistrictSearch(e.target.value)}
                  placeholder="Search Tamil Nadu district (e.g. Madurai, Coimbatore, Salem)..."
                  className="w-full text-xs bg-transparent border-0 focus:ring-0 focus:outline-none text-gray-800 placeholder-gray-400"
                  autoFocus
                />
              </div>

              <div className="max-h-60 overflow-y-auto p-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                {filteredDistricts.map((district) => (
                  <button
                    key={district.name}
                    type="button"
                    onClick={() => handleDistrictChange(district)}
                    className={`flex items-center justify-between p-2 rounded-xl text-left text-xs font-medium transition-all ${
                      selectedDistrict.name === district.name
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-gray-700 hover:bg-emerald-50 hover:text-emerald-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center ${
                        selectedDistrict.name === district.name ? 'bg-emerald-700 text-white' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {district.code}
                      </span>
                      <span className="truncate">{district.name}</span>
                    </div>
                    <span className={`text-[10px] font-mono ${selectedDistrict.name === district.name ? 'text-emerald-100' : 'text-gray-400'}`}>
                      {district.defaultPincode}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Popular Areas in Selected District */}
      {selectedDistrict.popularAreas.length > 0 && (
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center gap-1">
            <FiCompass className="w-3.5 h-3.5 text-emerald-600" />
            Popular Delivery Hubs in {selectedDistrict.name} (Click to Auto-fill):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {selectedDistrict.popularAreas.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => handleAreaQuickPick(area)}
                className="text-xs bg-gray-100 hover:bg-emerald-100 hover:text-emerald-900 border border-gray-200 hover:border-emerald-300 text-gray-700 px-2.5 py-1 rounded-lg transition-colors font-medium"
              >
                + {area}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Street / Door No / Apartment */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1 flex items-center gap-1.5">
          <FiHome className="text-emerald-600 w-3.5 h-3.5" />
          Street Address, Flat / Door No, Area Landmark *
        </label>
        <input
          type="text"
          value={value.street}
          onChange={(e) => onChange({ ...value, street: e.target.value })}
          placeholder="e.g. Flat 3B, Sri Krishna Apartments, 2nd Cross St, Gandhi Nagar"
          required
          className={`w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 ${ringFocus} transition-all shadow-sm`}
        />
      </div>

      {/* City / Taluk, State, Pincode & Country Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* City / Taluk */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
            City / Town / Taluk *
          </label>
          <input
            type="text"
            value={value.city || selectedDistrict.name}
            onChange={(e) => onChange({ ...value, city: e.target.value })}
            placeholder={selectedDistrict.headquarters}
            required
            className={`w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 ${ringFocus} transition-all shadow-sm`}
          />
        </div>

        {/* State (Locked to Tamil Nadu) */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1 flex items-center justify-between">
            <span>State *</span>
            <span className="text-[10px] text-emerald-600 font-bold">Locked</span>
          </label>
          <input
            type="text"
            value={TAMIL_NADU_STATE}
            readOnly
            className="w-full border border-emerald-200 bg-emerald-50/70 text-emerald-950 font-bold rounded-xl px-3.5 py-2.5 text-sm cursor-not-allowed shadow-sm"
          />
        </div>

        {/* Pincode */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1 flex items-center justify-between">
            <span>Pincode *</span>
            <span className="text-[10px] text-gray-400">{selectedDistrict.pincodeRange}</span>
          </label>
          <input
            type="text"
            value={value.zipCode || selectedDistrict.defaultPincode}
            onChange={(e) => onChange({ ...value, zipCode: e.target.value })}
            maxLength={6}
            placeholder={selectedDistrict.defaultPincode}
            required
            className={`w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 ${ringFocus} transition-all shadow-sm font-mono`}
          />
        </div>
      </div>

      {/* Country display */}
      <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600">
        <span>Delivery Region: <strong>Tamil Nadu, India</strong></span>
        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Active Express Zone
        </span>
      </div>
    </div>
  );
}
