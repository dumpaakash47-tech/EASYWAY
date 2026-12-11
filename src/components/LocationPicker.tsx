import { useState, useEffect } from 'react';
import { MapPin, ExternalLink, CheckCircle2, LocateFixed, Compass } from 'lucide-react';

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
}

export const LocationPicker = ({ onLocationSelect }: LocationPickerProps) => {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [status, setStatus] = useState<'detecting' | 'detected' | 'unavailable'>('detecting');
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');

  const detectCurrentLocation = () => {
    if (!('geolocation' in navigator)) {
      setStatus('unavailable');
      return;
    }

    setStatus('detecting');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setLocation(loc);
        setStatus('detected');
        onLocationSelect(loc.lat, loc.lng);
        setManualLat(loc.lat.toString());
        setManualLng(loc.lng.toString());
      },
      () => {
        setStatus('unavailable');
      }
    );
  };

  useEffect(() => {
    detectCurrentLocation();
  }, []);

  const handleManualInput = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (!isNaN(lat) && !isNaN(lng)) {
      setLocation({ lat, lng });
      setStatus('detected');
      onLocationSelect(lat, lng);
    }
  };

  const openGoogleMaps = () => {
    if (location) {
      window.open(`https://www.google.com/maps/@${location.lat},${location.lng},15z`, '_blank');
    } else {
      window.open('https://www.google.com/maps', '_blank');
    }
  };

  return (
    <div className="space-y-4">
      {/* GPS Detection Card */}
      <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-teal-50 border border-teal-200/70 text-teal-800 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-stone-900">Service Pin Location</h3>
          </div>

          <button
            type="button"
            onClick={detectCurrentLocation}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF8F5] hover:bg-stone-100 border border-stone-200 text-xs font-semibold text-stone-700 transition-colors"
          >
            <LocateFixed className="w-3.5 h-3.5 text-teal-700" />
            Use Current GPS
          </button>
        </div>

        {location ? (
          <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              Location pinned successfully
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-stone-600 tabular-nums">
              <div className="bg-white/90 rounded-lg px-2.5 py-1.5 border border-emerald-200/60">
                <span className="text-stone-400 block text-[10px] uppercase font-semibold">
                  Latitude
                </span>
                <span className="font-semibold text-stone-800">{location.lat.toFixed(6)}</span>
              </div>
              <div className="bg-white/90 rounded-lg px-2.5 py-1.5 border border-emerald-200/60">
                <span className="text-stone-400 block text-[10px] uppercase font-semibold">
                  Longitude
                </span>
                <span className="font-semibold text-stone-800">{location.lng.toFixed(6)}</span>
              </div>
            </div>
          </div>
        ) : status === 'detecting' ? (
          <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 px-3.5 py-3 flex items-center gap-2.5 text-xs font-medium text-amber-900">
            <div className="w-4 h-4 border-2 border-amber-700 border-t-transparent rounded-full animate-spin shrink-0" />
            Detecting your current location via browser GPS...
          </div>
        ) : (
          <div className="rounded-xl bg-[#FAF8F5] border border-stone-200 px-3.5 py-3 text-xs text-stone-600">
            Browser location access was blocked or unavailable. Click{' '}
            <strong className="text-stone-800">Use Current GPS</strong> or enter your coordinates below.
          </div>
        )}

        <button
          type="button"
          onClick={openGoogleMaps}
          className="mt-3.5 w-full py-2.5 px-4 rounded-xl bg-teal-50 hover:bg-teal-100/80 border border-teal-200/80 text-teal-900 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <ExternalLink className="w-4 h-4 text-teal-700" />
          Verify Pin in Google Maps
        </button>
      </div>

      {/* Manual Coordinate Entry Card */}
      <div className="bg-white rounded-2xl p-5 border border-stone-200 shadow-2xs">
        <div className="flex items-center gap-2 mb-3">
          <Compass className="w-4 h-4 text-stone-400" />
          <h3 className="text-sm font-bold text-stone-900">Or Enter Coordinates Manually</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
              Latitude
            </label>
            <input
              type="text"
              placeholder="e.g., 13.0827"
              value={manualLat}
              onChange={(e) => setManualLat(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 placeholder-stone-400 text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
              Longitude
            </label>
            <input
              type="text"
              placeholder="e.g., 80.2707"
              value={manualLng}
              onChange={(e) => setManualLng(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-stone-300 text-stone-900 placeholder-stone-400 text-sm tabular-nums focus:outline-none focus:bg-white focus:border-teal-700 focus:ring-4 focus:ring-teal-700/10 transition-all"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleManualInput}
          className="w-full py-2.5 px-4 rounded-xl bg-teal-800 hover:bg-teal-900 text-white text-sm font-semibold shadow-2xs transition-colors"
        >
          Set Coordinates
        </button>
      </div>
    </div>
  );
};