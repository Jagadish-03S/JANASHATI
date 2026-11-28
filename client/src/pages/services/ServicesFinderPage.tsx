
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  MapPin,
  Phone,
  Clock,
  Heart,
  Navigation,
  Compass,
  Building,
  Hospital,
  ShieldAlert,
  Flame,
  Ambulance,
  Pill,
  Droplets,
  Home,
  Accessibility,
  Eye,
  CheckCircle2,
  ExternalLink,
  X,
  Share2,
  Info,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { EmptyState } from '../../components/EmptyState';

// Leaflet
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const ChangeMapView: React.FC<{ center: [number, number]; zoom?: number }> = ({ center, zoom = 14 }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, map, zoom]);
  return null;
};

export const ServicesFinderPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'ALL';

  const [services, setServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Davanagere');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [viewMode, setViewMode] = useState<'LIST' | 'MAP' | 'SPLIT'>('SPLIT');
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedService, setSelectedService] = useState<any | null>(null);
  const [serviceModal, setServiceModal] = useState<any | null>(null);

  const { isAuthenticated } = useAuth();

  const defaultCenter: [number, number] = [14.4644, 75.9218];

  useEffect(() => {
    api.get('/services/categories').then((res) => {
      if (res.success) setCategories(res.categories || []);
    });
  }, []);

  useEffect(() => {
    fetchServices();
  }, [selectedCategory, selectedDistrict, userLocation]);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const params: any = {
        category: selectedCategory,
        district: selectedDistrict,
        search: searchQuery,
      };

      if (userLocation) {
        params.latitude = userLocation.lat;
        params.longitude = userLocation.lng;
      }

      const res = await api.get('/services', params);
      if (res.success) {
        setServices(res.services || []);
      }
    } catch (err) {
      console.error('Failed to load services:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchServices();
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        alert('Location permission denied or unavailable. You can manually select district/city.');
      }
    );
  };

  const handleToggleFavorite = async (serviceId: string) => {
    if (!isAuthenticated) {
      alert('Please sign in to save favorite services.');
      return;
    }

    try {
      const res = await api.post(`/services/${serviceId}/favorite`);
      if (res.success) {
        setServices((prev) =>
          prev.map((s) => (s.id === serviceId ? { ...s, isFavorite: res.isFavorite } : s))
        );
        if (serviceModal?.id === serviceId) {
          setServiceModal((prev: any) => ({ ...prev, isFavorite: res.isFavorite }));
        }
      }
    } catch (err) {
      console.error('Toggle favorite failed:', err);
    }
  };

  const getCategoryIcon = (code: string) => {
    switch (code) {
      case 'HOSPITALS':
        return <Hospital className="w-5 h-5 text-blue-600" />;
      case 'BLOOD_BANKS':
        return <Droplets className="w-5 h-5 text-red-600" />;
      case 'PHARMACIES':
        return <Pill className="w-5 h-5 text-emerald-600" />;
      case 'POLICE_STATIONS':
        return <ShieldAlert className="w-5 h-5 text-indigo-600" />;
      case 'FIRE_STATIONS':
        return <Flame className="w-5 h-5 text-amber-600" />;
      case 'AMBULANCE_SERVICES':
        return <Ambulance className="w-5 h-5 text-red-500" />;
      case 'PUBLIC_SHELTERS':
        return <Home className="w-5 h-5 text-teal-600" />;
      case 'ACCESSIBILITY_FACILITIES':
        return <Accessibility className="w-5 h-5 text-purple-600" />;
      default:
        return <Building className="w-5 h-5 text-slate-600" />;
    }
  };

  const mapCenter: [number, number] =
    selectedService && selectedService.latitude && selectedService.longitude
      ? [selectedService.latitude, selectedService.longitude]
      : userLocation
        ? [userLocation.lat, userLocation.lng]
        : defaultCenter;

  return (
    <div className="min-h-screen bg-janasathi-bg py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-janasathi-navy tracking-tight">
              Essential Public Services Finder
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Locate 24/7 hospitals, blood banks, pharmacies, police stations, and fire services across Davanagere.
            </p>
          </div>

          {/* Location & View Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleGetLocation}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl border flex items-center space-x-1.5 transition-colors shadow-subtle ${userLocation
                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
            >
              <Compass className={`w-4 h-4 text-janasathi-teal ${userLocation ? 'animate-spin' : ''}`} />
              <span>{userLocation ? 'GPS Located' : 'Find Near Me'}</span>
            </button>

            <div className="bg-white p-1 rounded-xl border border-slate-200/90 flex text-xs font-bold shadow-subtle">
              <button
                onClick={() => setViewMode('SPLIT')}
                className={`px-3 py-1.5 rounded-lg transition-colors hidden lg:block ${viewMode === 'SPLIT' ? 'bg-janasathi-navy text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                Split View
              </button>
              <button
                onClick={() => setViewMode('LIST')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'LIST' ? 'bg-janasathi-navy text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                List Only
              </button>
              <button
                onClick={() => setViewMode('MAP')}
                className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'MAP' ? 'bg-janasathi-navy text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
              >
                Map Only
              </button>
            </div>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="civic-card p-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by hospital name, pharmacy, police station, or address..."
                className="w-full pl-10 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    fetchServices();
                  }}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-janasathi-teal"
              >
                <option value="Davanagere">Davanagere District</option>
                <option value="Harihar">Harihar</option>
                <option value="Channagiri">Channagiri</option>
                <option value="Honnali">Honnali</option>
                <option value="ALL">All Regions</option>
              </select>

              <button
                type="submit"
                className="px-5 py-2 bg-janasathi-navy text-white text-xs font-bold rounded-xl hover:bg-janasathi-navy-light transition-colors shadow-sm"
              >
                Search
              </button>
            </div>
          </form>

          {/* Category Chips Scroll */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => {
                setSelectedCategory('ALL');
                setSearchParams({});
              }}
              className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${selectedCategory === 'ALL'
                ? 'bg-janasathi-teal text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              All Categories ({services.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat.code}
                onClick={() => {
                  setSelectedCategory(cat.code);
                  setSearchParams({ category: cat.code });
                }}
                className={`px-3.5 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${selectedCategory === cat.code
                  ? 'bg-janasathi-teal text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
              >
                {cat.name} ({cat._count?.services || 0})
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div
          className={`grid gap-6 ${viewMode === 'SPLIT' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
            }`}
        >
          {/* Services List Column */}
          {(viewMode === 'LIST' || viewMode === 'SPLIT') && (
            <div
              className={`${viewMode === 'SPLIT' ? 'lg:col-span-6' : 'w-full'
                } space-y-4 max-h-[750px] overflow-y-auto pr-1`}
            >
              {loading ? (
                <LoadingSkeleton count={3} />
              ) : services.length === 0 ? (
                <EmptyState
                  title="No services found"
                  description="Try adjusting your search query or selecting 'All Categories'."
                  actionText="Reset Filters"
                  onAction={() => {
                    setSelectedCategory('ALL');
                    setSearchQuery('');
                  }}
                />
              ) : (
                services.map((srv) => (
                  <div
                    key={srv.id}
                    onClick={() => {
                      setSelectedService(srv);
                      setServiceModal(srv);
                    }}
                    className={`p-5 bg-white rounded-2xl border transition-all cursor-pointer ${selectedService?.id === srv.id
                      ? 'border-janasathi-teal ring-2 ring-janasathi-teal/20 shadow-md'
                      : 'border-slate-200/90 hover:border-slate-300 shadow-card hover:shadow-card-hover'
                      }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 shadow-sm">
                          {getCategoryIcon(srv.categoryCode)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-2 py-0.5 rounded">
                              {srv.category?.name || srv.categoryCode}
                            </span>
                            {srv.isVerified && (
                              <span className="flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                <CheckCircle2 className="w-3 h-3 mr-0.5" />
                                Verified
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-slate-800 mt-1 line-clamp-1">
                            {srv.name}
                          </h3>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFavorite(srv.id);
                        }}
                        className={`p-2 rounded-xl transition-colors ${srv.isFavorite
                          ? 'text-red-500 bg-red-50'
                          : 'text-slate-400 hover:text-red-500 hover:bg-slate-50'
                          }`}
                        title={srv.isFavorite ? 'Remove favorite' : 'Save favorite'}
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </div>

                    <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                      {srv.description || srv.address}
                    </p>

                    <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs text-slate-600">
                      <div className="flex items-center space-x-1.5">
                        <Phone className="w-3.5 h-3.5 text-janasathi-teal shrink-0" />
                        <span className="font-bold text-slate-800">{srv.phone}</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{srv.openingHours}</span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-500 flex items-center gap-1 text-[11px]">
                        <MapPin className="w-3.5 h-3.5 text-janasathi-orange" />
                        {srv.district}, {srv.city}
                        {srv.distanceKm !== undefined && (
                          <strong className="text-slate-800 ml-1">({srv.distanceKm} km away)</strong>
                        )}
                      </span>

                      <span className="text-janasathi-teal font-bold hover:underline flex items-center gap-1 text-[11px]">
                        <span>Full Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Interactive Leaflet Map Column */}
          {(viewMode === 'MAP' || viewMode === 'SPLIT') && (
            <div
              className={`${viewMode === 'SPLIT' ? 'lg:col-span-6' : 'w-full'
                } h-[550px] lg:h-[750px] bg-slate-100 rounded-2xl overflow-hidden border border-slate-200/90 shadow-card relative`}
            >
              <MapContainer
                center={mapCenter}
                zoom={14}
                scrollWheelZoom={true}
                className="w-full h-full"
              >
                <ChangeMapView center={mapCenter} zoom={selectedService ? 16 : 14} />
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {services.map((srv) => {
                  if (!srv.latitude || !srv.longitude) return null;
                  return (
                    <Marker
                      key={srv.id}
                      position={[srv.latitude, srv.longitude]}
                      icon={customIcon}
                      eventHandlers={{
                        click: () => {
                          setSelectedService(srv);
                        },
                      }}
                    >
                      <Popup>
                        <div className="p-1 space-y-1.5 text-xs max-w-[220px]">
                          <div className="font-bold text-slate-900 leading-tight">{srv.name}</div>
                          <div className="text-[10px] text-janasathi-teal font-extrabold uppercase">
                            {srv.category?.name || srv.categoryCode}
                          </div>
                          <div className="text-slate-600 text-[11px] leading-relaxed">{srv.address}</div>
                          <div className="font-bold text-slate-800">Phone: {srv.phone}</div>
                          <div className="pt-1 flex gap-2">
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${srv.latitude},${srv.longitude}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-janasathi-teal font-bold text-[11px] hover:underline"
                            >
                              Directions ↗
                            </a>
                            <button
                              onClick={() => setServiceModal(srv)}
                              className="text-janasathi-navy font-bold text-[11px] hover:underline"
                            >
                              Details
                            </button>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </div>
          )}
        </div>

        {/* Detailed Service Modal */}
        {serviceModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-modal relative animate-fade-in">
              <button
                onClick={() => setServiceModal(null)}
                className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-janasathi-teal bg-janasathi-teal/10 px-2.5 py-0.5 rounded-full">
                    {serviceModal.category?.name || serviceModal.categoryCode}
                  </span>
                  {serviceModal.isVerified && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Government Verified
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-black text-janasathi-navy leading-snug">
                  {serviceModal.name}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {serviceModal.description || 'Essential public service facility serving Davanagere district residents.'}
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs text-slate-700">
                <div className="flex items-start space-x-2">
                  <MapPin className="w-4 h-4 text-janasathi-orange shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">Address:</span>
                    <p className="text-slate-500 mt-0.5">{serviceModal.address}, {serviceModal.district}, {serviceModal.city}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-janasathi-teal shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-800">Primary Contact: </span>
                    <a href={`tel:${serviceModal.phone}`} className="font-bold text-janasathi-teal hover:underline ml-1">
                      {serviceModal.phone}
                    </a>
                    {serviceModal.emergencyPhone && (
                      <span className="ml-2 font-bold text-red-600">
                        (Emergency: {serviceModal.emergencyPhone})
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-800">Working Hours: </span>
                    <span className="text-slate-600 ml-1">{serviceModal.openingHours}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-[11px] text-slate-400 pt-1">
                  <Info className="w-3.5 h-3.5" />
                  <span>Information Source: {serviceModal.sourceOfInfo}</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
                <a
                  href={`tel:${serviceModal.phone}`}
                  className="flex-1 py-2.5 bg-janasathi-navy hover:bg-janasathi-navy-light text-white font-bold text-xs rounded-xl text-center shadow flex items-center justify-center space-x-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Hospital / Service</span>
                </a>

                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${serviceModal.latitude},${serviceModal.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2.5 bg-janasathi-teal hover:bg-janasathi-teal-light text-white font-bold text-xs rounded-xl text-center shadow flex items-center justify-center space-x-1.5"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get Navigation Directions</span>
                </a>

                <button
                  onClick={() => handleToggleFavorite(serviceModal.id)}
                  className={`p-2.5 rounded-xl border transition-colors ${serviceModal.isFavorite
                    ? 'bg-red-50 text-red-600 border-red-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  title={serviceModal.isFavorite ? 'Remove favorite' : 'Bookmark service'}
                >
                  <Heart className="w-4 h-4 fill-current" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
