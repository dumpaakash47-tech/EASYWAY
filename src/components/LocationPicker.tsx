import { useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
}

export const LocationPicker = ({ onLocationSelect }: LocationPickerProps) => {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setLocation(loc);
          onLocationSelect(loc.lat, loc.lng);
          setManualLat(loc.lat.toString());
          setManualLng(loc.lng.toString());
        },
        () => {
          console.log('Geolocation permission denied');
        }
      );
    }
  }, []);

  const handleManualInput = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (!isNaN(lat) && !isNaN(lng)) {
      setLocation({ lat, lng });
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
      <div className="bg-white/5 rounded-xl p-6 border border-white/10">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-cyan-400" />
          <h3 className="text-white font-medium">Location Information</h3>
        </div>

        {location ? (
          <div className="space-y-2">
            <p className="text-green-400">Location detected successfully!</p>
            <p className="text-gray-400 text-sm">Latitude: {location.lat.toFixed(6)}</p>
            <p className="text-gray-400 text-sm">Longitude: {location.lng.toFixed(6)}</p>
          </div>
        ) : (
          <p className="text-yellow-400">Detecting your location...</p>
        )}

        <button
          onClick={openGoogleMaps}
          className="mt-4 w-full py-2 rounded-xl bg-blue-500/20 border border-blue-500/30 text-blue-400 hover:bg-blue-500/30 transition-all"
        >
          Open in Google Maps
        </button>
      </div>

      <div className="bg-white/5 rounded-xl p-6 border border-white/10">
        <h3 className="text-white font-medium mb-4">Or Enter Coordinates Manually</h3>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Latitude (e.g., 40.7128)"
            value={manualLat}
            onChange={(e) => setManualLat(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <input
            type="text"
            placeholder="Longitude (e.g., -74.0060)"
            value={manualLng}
            onChange={(e) => setManualLng(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <button
            onClick={handleManualInput}
            className="w-full py-2 rounded-xl bg-cyan-500 text-white font-semibold hover:bg-cyan-600 transition-all"
          >
            Set Location
          </button>
        </div>
      </div>
    </div>
  );
};
