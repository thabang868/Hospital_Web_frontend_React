import { useState, useEffect, useCallback, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import { Search, MapPin, Phone, Clock, Navigation, ExternalLink, Locate, Building2 } from 'lucide-react';
import * as facilitiesApi from '../api/facilities.api';
import { useGeolocation } from '../hooks/useGeolocation';
import { FACILITY_TYPES } from '../utils/constants';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import Alert from '../components/ui/Alert';

// Fix default leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom colored markers using SVG
const createFacilityIcon = (color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width: 32px; height: 32px; border-radius: 50% 50% 50% 0;
      background: ${color}; transform: rotate(-45deg);
      border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      display: flex; align-items: center; justify-content: center;
    "><div style="
      width: 10px; height: 10px; border-radius: 50%;
      background: white; transform: rotate(45deg);
    "></div></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

const userIcon = L.divIcon({
  className: 'custom-marker',
  html: `<div style="
    width: 20px; height: 20px; border-radius: 50%;
    background: #2563EB; border: 4px solid white;
    box-shadow: 0 0 0 3px rgba(37,99,235,0.3), 0 2px 8px rgba(0,0,0,0.2);
    animation: pulse 2s ease-in-out infinite;
  "></div>
  <style>@keyframes pulse { 0%,100% { box-shadow: 0 0 0 3px rgba(37,99,235,0.3), 0 2px 8px rgba(0,0,0,0.2); } 50% { box-shadow: 0 0 0 8px rgba(37,99,235,0.1), 0 2px 8px rgba(0,0,0,0.2); } }</style>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const facilityColors = {
  hospital: '#EF4444',
  clinic: '#3B82F6',
  pharmacy: '#10B981',
  dentist: '#8B5CF6',
  doctor: '#F59E0B',
};

function getDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function RecenterMap({ position, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo([position.lat, position.lng], zoom || 14, { duration: 1 });
  }, [position, zoom, map]);
  return null;
}

function FlyToFacility({ facility }) {
  const map = useMap();
  useEffect(() => {
    if (facility) {
      map.flyTo([facility.latitude, facility.longitude], 16, { duration: 0.8 });
    }
  }, [facility, map]);
  return null;
}

export default function MapPage() {
  const { position, error: geoError, loading: geoLoading, refresh: refreshLocation } = useGeolocation();
  const [facilities, setFacilities] = useState([]);
  const [facilityType, setFacilityType] = useState('');
  const [radius, setRadius] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedFacility, setSelectedFacility] = useState(null);

  const defaultCenter = { lat: -26.2041, lng: 28.0473 }; // Johannesburg
  const mapCenter = position || defaultCenter;
  const [fetchCenter, setFetchCenter] = useState(null);
  const [initialFetched, setInitialFetched] = useState(false);

  // Set fetch center once we have position (or use default)
  useEffect(() => {
    if (!initialFetched) {
      if (position) {
        setFetchCenter(position);
        setInitialFetched(true);
      } else if (!geoLoading) {
        setFetchCenter(defaultCenter);
        setInitialFetched(true);
      }
    }
  }, [position, geoLoading, initialFetched]);

  const fetchFacilities = useCallback(async (center) => {
    const c = center || fetchCenter;
    if (!c) return;
    try {
      setLoading(true);
      setError('');
      setSelectedFacility(null);
      const params = {
        lat: c.lat,
        lng: c.lng,
        radius: radius * 1000,
      };
      if (facilityType) params.type = facilityType;

      const response = await facilitiesApi.getNearby(params);
      const data = Array.isArray(response.data) ? response.data : [];

      const withDistance = data.map((f) => ({
        ...f,
        distance: getDistanceKm(c.lat, c.lng, parseFloat(f.latitude), parseFloat(f.longitude)),
      })).sort((a, b) => a.distance - b.distance);

      setFacilities(withDistance);
    } catch {
      // Fallback: try refresh from Overpass
      try {
        const refreshRes = await facilitiesApi.refresh({
          lat: c.lat,
          lng: c.lng,
          radius: radius * 1000,
        });
        const data = Array.isArray(refreshRes.data) ? refreshRes.data : [];
        const withDistance = data.map((f) => ({
          ...f,
          distance: getDistanceKm(c.lat, c.lng, parseFloat(f.latitude), parseFloat(f.longitude)),
        })).sort((a, b) => a.distance - b.distance);
        const filtered = facilityType ? withDistance.filter((f) => f.facility_type === facilityType) : withDistance;
        setFacilities(filtered);
        setError('');
      } catch {
        setError('Could not load facilities. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [fetchCenter, radius, facilityType]);

  // Fetch when center is set or type/radius changes
  useEffect(() => {
    if (fetchCenter) fetchFacilities();
  }, [fetchCenter, facilityType, radius]);

  const filteredFacilities = useMemo(() => {
    if (!searchQuery.trim()) return facilities;
    const q = searchQuery.toLowerCase();
    return facilities.filter((f) =>
      f.name?.toLowerCase().includes(q) || f.address?.toLowerCase().includes(q) || f.facility_type?.toLowerCase().includes(q)
    );
  }, [facilities, searchQuery]);

  const getFacilityColor = (type) => facilityColors[type] || '#6B7280';
  const getFacilityLabel = (type) => {
    const found = FACILITY_TYPES.find((t) => t.value === type);
    return found ? found.label : type?.charAt(0).toUpperCase() + type?.slice(1) || 'Facility';
  };

  const openDirections = (facility) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`;
    window.open(url, '_blank');
  };

  return (
    <div className="h-[calc(100vh-8rem)] md:h-[calc(100vh-5rem)] flex flex-col md:flex-row gap-0 -m-4 lg:-m-8 animate-fadeIn">
      {/* Sidebar panel */}
      <div className="w-full md:w-80 lg:w-96 bg-white border-r border-slate-100 flex flex-col overflow-hidden z-10">
        <div className="p-4 border-b border-slate-100 space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search facilities..."
              className="w-full pl-10 pr-4 h-11 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>

          {/* Facility type chips */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wide">Facility Type</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFacilityType('')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  !facilityType
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                All
              </button>
              {FACILITY_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setFacilityType(t.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                    facilityType === t.value
                      ? 'text-white shadow-md'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                  style={facilityType === t.value ? { background: t.color, boxShadow: `0 4px 12px ${t.color}40` } : {}}
                >
                  <span>{t.icon}</span> {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Radius slider */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Radius</label>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{radius} km</span>
            </div>
            <input type="range" min="1" max="30" value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full" />
          </div>
        </div>

        {/* Facility list */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <LoadingSpinner size="sm" message="Finding nearby facilities..." className="py-12" />
          ) : filteredFacilities.length === 0 ? (
            <div className="p-8 text-center">
              <Building2 className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-500">No facilities found</p>
              <p className="text-xs text-slate-400 mt-1">Try increasing the radius or changing the type</p>
            </div>
          ) : (
            <>
              <div className="px-4 py-2 bg-slate-50 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-500">{filteredFacilities.length} facilities found</p>
              </div>
              <div className="divide-y divide-slate-50">
                {filteredFacilities.map((facility) => {
                  const fId = facility.id || facility.osm_id;
                  const color = getFacilityColor(facility.facility_type);
                  const isSelected = selectedFacility?.id === fId;
                  return (
                    <button
                      key={fId}
                      onClick={() => setSelectedFacility(facility)}
                      className={`w-full text-left p-4 hover:bg-blue-50/50 transition-all ${isSelected ? 'bg-blue-50 border-l-[3px]' : ''}`}
                      style={isSelected ? { borderColor: color } : {}}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 text-white text-sm shadow-sm"
                          style={{ background: color }}
                        >
                          <MapPin className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-700 truncate">{facility.name}</p>
                          {facility.address && <p className="text-xs text-slate-400 truncate mt-0.5">{facility.address}</p>}
                          <div className="flex items-center gap-2 mt-1.5">
                            <Badge variant="info" className="text-[10px]">{getFacilityLabel(facility.facility_type)}</Badge>
                            <span className="text-xs font-semibold" style={{ color }}>{facility.distance?.toFixed(1)} km</span>
                            {facility.emergency_services && <Badge variant="danger" className="text-[10px]">ER</Badge>}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative">
        {error && (
          <div className="absolute top-4 right-4 z-[1000] max-w-xs">
            <Alert variant="error" onClose={() => setError('')}>{error}</Alert>
          </div>
        )}
        {geoError && (
          <div className="absolute top-4 right-4 z-[1000] max-w-xs">
            <Alert variant="warning">Location access denied. Showing Johannesburg.</Alert>
          </div>
        )}

        {/* My Location button */}
        <button
          onClick={() => { refreshLocation(); if (position) { setFetchCenter(position); } }}
          className="absolute bottom-6 right-4 z-[1000] bg-white p-3 rounded-xl shadow-lg border border-slate-200 hover:bg-blue-50 hover:border-blue-300 transition-all group"
          title="Center on my location"
        >
          <Locate className="h-5 w-5 text-slate-500 group-hover:text-blue-600 transition-colors" />
        </button>

        <MapContainer
          center={[mapCenter.lat, mapCenter.lng]}
          zoom={14}
          className="h-full w-full z-0"
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap position={position} />
          {selectedFacility && <FlyToFacility facility={selectedFacility} />}

          {/* Radius circle */}
          {mapCenter && (
            <Circle
              center={[mapCenter.lat, mapCenter.lng]}
              radius={radius * 1000}
              pathOptions={{ color: '#2563EB', fillColor: '#2563EB', fillOpacity: 0.05, weight: 1, dashArray: '5 5' }}
            />
          )}

          {/* User location marker */}
          {position && (
            <Marker position={[position.lat, position.lng]} icon={userIcon}>
              <Popup>
                <div className="text-center p-2">
                  <p className="font-bold text-sm text-blue-600">Your Location</p>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Facility markers */}
          {filteredFacilities.map((facility) => {
            const lat = parseFloat(facility.latitude);
            const lng = parseFloat(facility.longitude);
            if (!lat || !lng) return null;
            const color = getFacilityColor(facility.facility_type);
            return (
              <Marker
                key={facility.id || facility.osm_id}
                position={[lat, lng]}
                icon={createFacilityIcon(color)}
                eventHandlers={{ click: () => setSelectedFacility(facility) }}
              >
                <Popup>
                  <div className="min-w-[220px] p-1">
                    <h3 className="font-bold text-sm text-slate-800 mb-1">{facility.name}</h3>
                    {facility.address && <p className="text-xs text-slate-500 mb-2">{facility.address}</p>}
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                        style={{ background: color }}
                      >
                        {getFacilityLabel(facility.facility_type)}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">{facility.distance?.toFixed(1)} km</span>
                    </div>
                    {facility.phone && (
                      <a href={`tel:${facility.phone}`} className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline mb-1">
                        <Phone className="h-3 w-3" /> {facility.phone}
                      </a>
                    )}
                    {facility.operating_hours?.raw && (
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
                        <Clock className="h-3 w-3" /> {facility.operating_hours.raw}
                      </div>
                    )}
                    <button
                      onClick={() => openDirections(facility)}
                      className="w-full mt-1 flex items-center justify-center gap-1.5 bg-blue-600 text-white text-xs font-semibold px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Navigation className="h-3 w-3" /> Get Directions
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
