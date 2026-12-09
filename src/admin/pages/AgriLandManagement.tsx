import { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  MapPin,
  Eye,
  Image as ImageIcon,
  CheckCircle2,
  RotateCcw,
  Layers,
  Compass,
  Check,
  X,
  Clock
} from 'lucide-react';
import Pagination from '../../components/admin/Pagination';
import AgroLoader from '../../components/common/AgroLoader';
import { useConfirm } from '../components/ConfirmDialog';

// Import separate modular components & modals
import type {
  AgriLand,
  AgriLandDealType,
  AgriLandLocation,
  AgriLandDeedType,
  AgriLandCategory,
  AgriLandTerrain,
  AgriLandElephantFence,
  AgriLandWildlifeThreat,
  AgriLandBoundaryFencing,
  AgriLandFarmBuilding,
  AgriLandIrrigationTech,
  AgriLandMachineryAccess,
  AgriLandCrop,
  AgriLandAccessRoad,
  AgriLandElectricity,
  AgriLandWaterSource
} from '../components/agriLand/types';
import { AgriLandFormModal } from '../components/agriLand/AgriLandFormModal';
import { AgriLandViewModal } from '../components/agriLand/AgriLandViewModal';
import { AgriLandImagesModal } from '../components/agriLand/AgriLandImagesModal';
import { AgriLandMasterManager } from '../components/agriLand/AgriLandMasterManager';
import { agriLandService } from '../../services/agriLand.service';

export default function AgriLandManagement() {
  const { confirm } = useConfirm();

  // Active top-level tab: 'lands' (Main listing) or 'master' (Associate data)
  const [activeTab, setActiveTab] = useState<'lands' | 'master'>('lands');

  // Listings state
  const [lands, setLands] = useState<AgriLand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLands, setTotalLands] = useState(0);

  // Filters state
  const [search, setSearch] = useState('');
  const [filterDealType, setFilterDealType] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterCultivated, setFilterCultivated] = useState('');
  const [filterActive, setFilterActive] = useState('');
  const [filterApprovalStatus, setFilterApprovalStatus] = useState<string>('all');
  const [pendingCount, setPendingCount] = useState<number>(0);

  // Master lookups for form dropdowns & filters
  const [dealTypes, setDealTypes] = useState<AgriLandDealType[]>([]);
  const [locations, setLocations] = useState<AgriLandLocation[]>([]);
  const [deedTypes, setDeedTypes] = useState<AgriLandDeedType[]>([]);
  const [categories, setCategories] = useState<AgriLandCategory[]>([]);
  const [terrains, setTerrains] = useState<AgriLandTerrain[]>([]);
  const [elephantFences, setElephantFences] = useState<AgriLandElephantFence[]>([]);
  const [wildlifeThreats, setWildlifeThreats] = useState<AgriLandWildlifeThreat[]>([]);
  const [boundaryFencings, setBoundaryFencings] = useState<AgriLandBoundaryFencing[]>([]);
  const [farmBuildings, setFarmBuildings] = useState<AgriLandFarmBuilding[]>([]);
  const [irrigationTechs, setIrrigationTechs] = useState<AgriLandIrrigationTech[]>([]);
  const [machineryAccesses, setMachineryAccesses] = useState<AgriLandMachineryAccess[]>([]);
  const [crops, setCrops] = useState<AgriLandCrop[]>([]);
  const [accessRoads, setAccessRoads] = useState<AgriLandAccessRoad[]>([]);
  const [electricities, setElectricities] = useState<AgriLandElectricity[]>([]);
  const [waterSources, setWaterSources] = useState<AgriLandWaterSource[]>([]);

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [landToEdit, setLandToEdit] = useState<AgriLand | null>(null);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingLand, setViewingLand] = useState<AgriLand | null>(null);

  const [isImagesModalOpen, setIsImagesModalOpen] = useState(false);
  const [landForImages, setLandForImages] = useState<AgriLand | null>(null);

  // Fetch all master lookups
  const fetchAllLookups = async () => {
    try {
      const lookups = await agriLandService.getLookups();
      setDealTypes(lookups.dealTypes);
      setLocations(lookups.locations);
      setDeedTypes(lookups.deedTypes);
      setCategories(lookups.categories);
      setTerrains(lookups.terrains);
      setElephantFences(lookups.elephantFences);
      setWildlifeThreats(lookups.wildlifeThreats);
      setBoundaryFencings(lookups.boundaryFencings);
      setFarmBuildings(lookups.farmBuildings);
      setIrrigationTechs(lookups.irrigationTechs);
      setMachineryAccesses(lookups.machineryAccesses);
      setCrops(lookups.crops);
      setAccessRoads(lookups.accessRoads);
      setElectricities(lookups.electricities);
      setWaterSources(lookups.waterSources);
    } catch (err) {
      console.error('Error fetching master lookups:', err);
    }
  };

  // Fetch pending lands count for KPI card
  const fetchPendingCount = async () => {
    try {
      const total = await agriLandService.getPendingCount();
      setPendingCount(total);
    } catch (err) {
      console.error('Error fetching pending lands count:', err);
    }
  };

  // Fetch AgriLands with filters & pagination
  const fetchLands = async (page = 1) => {
    setIsLoading(true);
    try {
      const { items, pagination } = await agriLandService.getAdminLands({
        page,
        limit: 12,
        search,
        dealTypeId: filterDealType,
        locationId: filterLocation,
        landCategoryId: filterCategory,
        isCultivated: filterCultivated,
        activeOnly: filterActive === 'true',
        approvalStatus: filterApprovalStatus,
      });
      setLands(items);
      setTotalPages(pagination.totalPages);
      setTotalLands(pagination.total);
    } catch (err) {
      console.error('Error fetching agri lands:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllLookups();
    fetchPendingCount();
  }, []);

  useEffect(() => {
    fetchLands(currentPage);
  }, [currentPage, search, filterDealType, filterLocation, filterCategory, filterCultivated, filterActive, filterApprovalStatus]);

  const handleResetFilters = () => {
    setSearch('');
    setFilterDealType('');
    setFilterLocation('');
    setFilterCategory('');
    setFilterCultivated('');
    setFilterActive('');
    setFilterApprovalStatus('all');
    setCurrentPage(1);
  };

  const handleOpenCreate = () => {
    setLandToEdit(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (land: AgriLand) => {
    setLandToEdit(land);
    setIsFormModalOpen(true);
  };

  const handleOpenView = (land: AgriLand) => {
    setViewingLand(land);
    setIsViewModalOpen(true);
  };

  const handleOpenImages = (land: AgriLand) => {
    setLandForImages(land);
    setIsImagesModalOpen(true);
  };

  const handleToggleStatus = async (land: AgriLand) => {
    try {
      await agriLandService.toggleLandStatus(land.id);
      fetchLands(currentPage);
    } catch (err) {
      console.error('Failed to toggle land status:', err);
    }
  };

  const handleUpdateApprovalStatus = async (
    land: AgriLand,
    newStatus: 'APPROVED' | 'REJECTED' | 'PENDING',
    reason?: string
  ) => {
    if (newStatus === 'REJECTED') {
      const isConfirmed = await confirm({
        title: 'Reject Agri Land Listing',
        subtitle: 'ඉඩම් ලැයිස්තුගත කිරීම ප්‍රතික්ෂේප කිරීම',
        message: `Are you sure you want to reject "${land.titleEn}"? It will not be shown to visitors on the public website.`,
        confirmText: 'Reject Listing',
        type: 'danger'
      });
      if (!isConfirmed) return;
    }

    try {
      await agriLandService.updateApprovalStatus(land.id, newStatus, reason);
      fetchLands(currentPage);
      fetchPendingCount();
      if (viewingLand?.id === land.id) {
        setViewingLand((prev) => (prev ? { ...prev, approvalStatus: newStatus, rejectionReason: reason || null } : null));
      }
    } catch (err) {
      console.error('Failed to update land approval status:', err);
    }
  };

  const handleDelete = async (land: AgriLand) => {
    const isConfirmed = await confirm({
      title: 'Delete Agri Land Listing',
      subtitle: 'කෘෂිකාර්මික ඉඩම ස්ථිරවම ඉවත් කිරීම',
      message: `Are you sure you want to delete "${land.titleEn}"? All associated photos and records will be deleted permanently.`,
      confirmText: 'Delete Land Listing'
    });

    if (!isConfirmed) return;

    try {
      await agriLandService.deleteLand(land.id);
      fetchLands(currentPage);
    } catch (err) {
      console.error('Failed to delete land listing:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Agri Land Management
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 font-sinhala">
            කෘෂිකාර්මික ඉඩම් ලැයිස්තුගත කිරීම් සහ ආශ්‍රිත දත්ත කළමනාකරණය
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleOpenCreate}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-semibold shadow-xs hover:shadow transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Agri Land</span>
          </button>
        </div>
      </div>

      {/* Top Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Lands</span>
            <h4 className="text-lg font-bold text-slate-800">{totalLands}</h4>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setFilterApprovalStatus(filterApprovalStatus === 'PENDING' ? 'all' : 'PENDING');
            setCurrentPage(1);
          }}
          className={`text-left p-4 rounded-2xl border transition shadow-xs flex items-center justify-between cursor-pointer ${
            filterApprovalStatus === 'PENDING'
              ? 'bg-amber-100/80 border-amber-400 ring-2 ring-amber-400/30'
              : pendingCount > 0
              ? 'bg-amber-50/70 border-amber-300 ring-1 ring-amber-400/20 hover:bg-amber-100/60'
              : 'bg-white border-slate-200/80 hover:border-slate-300'
          }`}
          title="Click to filter Pending listings"
        >
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${pendingCount > 0 ? 'bg-amber-500 text-white animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pending Review</span>
              <div className="flex items-center gap-1.5">
                <h4 className="text-lg font-bold text-slate-800">{pendingCount}</h4>
                {pendingCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-amber-200 text-amber-900">
                    Needs Review
                  </span>
                )}
              </div>
            </div>
          </div>
        </button>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Deal Types</span>
            <h4 className="text-lg font-bold text-slate-800">{dealTypes.length}</h4>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Locations</span>
            <h4 className="text-lg font-bold text-slate-800">{locations.length}</h4>
          </div>
        </div>
      </div>

      {/* ── Main Tab Navigation ── */}
      <div className="flex border-b border-slate-200 overflow-x-auto gap-2 bg-white px-5 pt-3 rounded-2xl shadow-xs border border-slate-200/80">
        <button
          type="button"
          onClick={() => setActiveTab('lands')}
          className={`flex items-center gap-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTab === 'lands'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Agri Lands Listings</span>
          <span className="text-xs text-slate-400 font-normal font-sinhala">(කෘෂිකාර්මික ඉඩම් ලැයිස්තුව)</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${activeTab === 'lands' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
            {totalLands}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('master')}
          className={`flex items-center gap-2 pb-3.5 px-4 text-sm font-bold border-b-2 transition-all cursor-pointer shrink-0 ${
            activeTab === 'master'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Associate Master Tables</span>
          <span className="text-xs text-slate-400 font-normal font-sinhala">(ආශ්‍රිත ප්‍රධාන වගු 15)</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${activeTab === 'master' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
            15 Tables
          </span>
        </button>
      </div>

      {/* TAB 1: MAIN LANDS LISTINGS */}
      {activeTab === 'lands' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Filters Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search lands, owners, districts..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              {/* Deal Type Filter */}
              <select
                value={filterDealType}
                onChange={(e) => {
                  setFilterDealType(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
              >
                <option value="">All Deal Types (සියලු ගනුදෙනු)</option>
                {dealTypes.map((dt) => (
                  <option key={dt.id} value={dt.id}>
                    {dt.nameEn} ({dt.nameSi})
                  </option>
                ))}
              </select>

              {/* Location Filter */}
              <select
                value={filterLocation}
                onChange={(e) => {
                  setFilterLocation(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
              >
                <option value="">All Locations (සියලු දිස්ත්‍රික්ක)</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.districtEn} ({loc.districtSi}) - {loc.provinceEn}
                  </option>
                ))}
              </select>

              {/* Land Category Filter */}
              <select
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
              >
                <option value="">All Categories (සියලු ඉඩම් වර්ග)</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nameEn} ({cat.nameSi})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-2">
                {/* Approval Status Filter */}
                <select
                  value={filterApprovalStatus}
                  onChange={(e) => {
                    setFilterApprovalStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-1.5 border rounded-xl text-xs font-semibold transition ${
                    filterApprovalStatus === 'PENDING'
                      ? 'bg-amber-50 border-amber-300 text-amber-800'
                      : filterApprovalStatus === 'APPROVED'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : filterApprovalStatus === 'REJECTED'
                      ? 'bg-rose-50 border-rose-300 text-rose-800'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <option value="all">Approval: All (සියල්ල)</option>
                  <option value="PENDING">Pending Review (අනුමැතිය අපේක්ෂිත)</option>
                  <option value="APPROVED">Approved (අනුමත කළ)</option>
                  <option value="REJECTED">Rejected (ප්‍රතික්ෂේපිත)</option>
                </select>

                {/* Cultivation Filter */}
                <select
                  value={filterCultivated}
                  onChange={(e) => {
                    setFilterCultivated(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                >
                  <option value="">Cultivation: All</option>
                  <option value="true">Cultivated Only (වගා කළ)</option>
                  <option value="false">Uncultivated (වගා නොකළ)</option>
                </select>

                {/* Active Status Filter */}
                <select
                  value={filterActive}
                  onChange={(e) => {
                    setFilterActive(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800"
                >
                  <option value="">Status: All</option>
                  <option value="true">Active Only</option>
                  <option value="false">Inactive Only</option>
                </select>

                {(search || filterDealType || filterLocation || filterCategory || filterCultivated || filterActive || filterApprovalStatus !== 'all') && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-xl transition cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <span className="text-xs text-slate-400 font-medium">
                Showing {lands.length} of {totalLands} listings
              </span>
            </div>
          </div>

          {/* Listings Table Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              {isLoading ? (
                <div className="py-20 flex justify-center">
                  <AgroLoader />
                </div>
              ) : lands.length === 0 ? (
                <div className="py-20 text-center text-slate-400">
                  <Layers className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                  <p className="text-base font-semibold text-slate-700">No Agri Lands Found</p>
                  <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or click "Add New Agri Land"</p>
                </div>
              ) : (
                <table className="w-full min-w-[850px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-gray-50/90 text-gray-500 uppercase tracking-wider text-[11px] font-bold border-b border-gray-200">
                      <th className="px-3 py-2 whitespace-nowrap">Land Details</th>
                      <th className="px-3 py-2 whitespace-nowrap">Deal & Category</th>
                      <th className="px-3 py-2 whitespace-nowrap">Location</th>
                      <th className="px-3 py-2 whitespace-nowrap">Size & Price</th>
                      <th className="px-3 py-2 whitespace-nowrap text-center">Photos</th>
                      <th className="px-3 py-2 whitespace-nowrap text-center">Approval</th>
                      <th className="px-3 py-2 whitespace-nowrap text-center">Active</th>
                      <th className="px-3 py-2 whitespace-nowrap text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {lands.map((land) => {
                      const cover = land.images?.find((img) => img.isPrimary) || land.images?.[0];
                      return (
                        <tr key={land.id} className="hover:bg-gray-50/70 transition-colors">
                          {/* Land details with photo */}
                          <td className="px-3 py-1.5 whitespace-nowrap">
                            <div className="flex items-center gap-2 max-w-xs">
                              {cover ? (
                                <img
                                  src={cover.imageUrl}
                                  alt={land.titleEn}
                                  className="w-6 h-6 rounded object-cover border border-gray-200 shrink-0"
                                />
                              ) : (
                                <div className="w-6 h-6 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center shrink-0">
                                  <MapPin size={13} />
                                </div>
                              )}
                              <span className="font-semibold text-gray-900 truncate text-xs" title={land.titleEn}>
                                {land.titleEn}
                              </span>
                              {land.user ? (
                                <span
                                  className="text-[9px] px-1 py-0.2 rounded font-medium bg-blue-50 text-blue-700 border border-blue-200 shrink-0"
                                  title={`User: ${land.user.name || land.user.email}`}
                                >
                                  User
                                </span>
                              ) : null}
                            </div>
                          </td>

                          {/* Deal & Category */}
                          <td className="px-3 py-1.5 whitespace-nowrap text-gray-700">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800 shrink-0">
                                {land.dealType?.nameEn || '-'}
                              </span>
                              <span className="text-[11px] text-gray-500 truncate max-w-[120px]" title={land.landCategory?.nameEn || ''}>
                                {land.landCategory?.nameEn || '-'}
                              </span>
                            </div>
                          </td>

                          {/* Location */}
                          <td className="px-3 py-1.5 whitespace-nowrap text-gray-700">
                            <span className="truncate max-w-[130px] inline-block font-medium text-xs" title={`${land.location?.districtEn || '-'}${land.location?.provinceEn ? `, ${land.location.provinceEn}` : ''}`}>
                              {land.location?.districtEn || '-'}{land.location?.provinceEn ? `, ${land.location.provinceEn}` : ''}
                            </span>
                          </td>

                          {/* Size & Price */}
                          <td className="px-3 py-1.5 whitespace-nowrap text-gray-700">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-gray-900 text-xs">
                                {land.acres ? `${land.acres}A ` : ''}
                                {land.perches ? `${land.perches}P` : ''}
                                {!land.acres && !land.perches && (land.totalPerches ? `${land.totalPerches}P` : '-')}
                              </span>
                              <span className="text-[11px] text-emerald-700 font-medium truncate max-w-[120px]" title={land.priceEn || land.priceSi || ''}>
                                {land.priceEn || land.priceSi ? `• ${land.priceEn || land.priceSi}` : ''}
                              </span>
                            </div>
                          </td>

                          {/* Photos count */}
                          <td className="px-3 py-1.5 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleOpenImages(land)}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 transition cursor-pointer"
                              title="Manage Photos"
                            >
                              <ImageIcon size={12} className="text-gray-500" />
                              <span>{land.images?.length || 0}</span>
                            </button>
                          </td>

                          {/* Approval Status */}
                          <td className="px-3 py-1.5 text-center whitespace-nowrap">
                            {land.approvalStatus === 'PENDING' ? (
                              <div className="inline-flex items-center gap-1">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                  <span>Pending</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateApprovalStatus(land, 'APPROVED')}
                                  title="Approve"
                                  className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition cursor-pointer"
                                >
                                  <Check size={14} className="stroke-[2.5]" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateApprovalStatus(land, 'REJECTED')}
                                  title="Reject"
                                  className="p-1 text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                                >
                                  <X size={14} className="stroke-[2.5]" />
                                </button>
                              </div>
                            ) : land.approvalStatus === 'REJECTED' ? (
                              <button
                                type="button"
                                onClick={() => handleUpdateApprovalStatus(land, 'APPROVED')}
                                title="Click to Re-Approve"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-800 hover:bg-rose-200 transition cursor-pointer"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                <span>Rejected</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleUpdateApprovalStatus(land, 'REJECTED')}
                                title="Click to Reject"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition cursor-pointer"
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                <span>Approved</span>
                              </button>
                            )}
                          </td>

                          {/* Active Status toggle */}
                          <td className="px-3 py-1.5 text-center whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleToggleStatus(land)}
                              title="Toggle active status"
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold transition cursor-pointer ${
                                land.activeState
                                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${land.activeState ? 'bg-emerald-600' : 'bg-gray-400'}`} />
                              <span>{land.activeState ? 'Active' : 'Inactive'}</span>
                            </button>
                          </td>

                          {/* Actions */}
                          <td className="px-3 py-1.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleOpenView(land)}
                                className="p-1 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                                title="View Details"
                              >
                                <Eye size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenImages(land)}
                                className="p-1 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded transition-colors cursor-pointer"
                                title="Manage Photos"
                              >
                                <ImageIcon size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(land)}
                                className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                                title="Edit"
                              >
                                <Edit size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(land)}
                                className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                                title="Delete"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-slate-200 flex justify-center">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={(p) => setCurrentPage(p)}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MASTER / ASSOCIATE DATA MANAGER */}
      {activeTab === 'master' && (
        <div className="animate-fadeIn">
          <AgriLandMasterManager
            onRefreshParent={fetchAllLookups}
          />
        </div>
      )}

      {/* Separate Modal: Create & Edit AgriLand */}
      <AgriLandFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSuccess={() => {
          fetchLands(currentPage);
          fetchAllLookups();
        }}
        onRefreshLookups={fetchAllLookups}
        landToEdit={landToEdit}
        dealTypes={dealTypes}
        locations={locations}
        deedTypes={deedTypes}
        categories={categories}
        terrains={terrains}
        elephantFences={elephantFences}
        wildlifeThreats={wildlifeThreats}
        boundaryFencings={boundaryFencings}
        farmBuildings={farmBuildings}
        irrigationTechs={irrigationTechs}
        machineryAccesses={machineryAccesses}
        crops={crops}
        accessRoads={accessRoads}
        electricities={electricities}
        waterSources={waterSources}
      />

      {/* Separate Modal: View Details */}
      <AgriLandViewModal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        land={viewingLand}
        onUpdateApprovalStatus={handleUpdateApprovalStatus}
      />

      {/* Separate Modal: Images Management */}
      <AgriLandImagesModal
        isOpen={isImagesModalOpen}
        onClose={() => setIsImagesModalOpen(false)}
        land={landForImages}
        onSuccess={() => fetchLands(currentPage)}
      />
    </div>
  );
}
