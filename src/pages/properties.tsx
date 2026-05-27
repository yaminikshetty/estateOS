import React, { useState, useEffect } from 'react';
import { subscribeCollection, addRecord, updateRecord, deleteRecord } from '../lib/firebase';
import { useAuth } from '../lib/auth';

import { 
  Plus, 
  Search, 
  MapPin, 
  Trash2, 
  Pencil, 
  X
} from 'lucide-react';

interface Property {
  id: string;
  title: string;
  address: string;
  city: string;
  state: string;
  price: number;
  type: 'residential' | 'commercial' | 'rental' | 'land';
  status: 'active' | 'pending' | 'sold' | 'off-market';
  bedrooms?: number;
  bathrooms?: number;
  sqft?: number;
  image: string;
  brokerage: string;
}

export default function Properties() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  // Form State
  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("CA");
  const [price, setPrice] = useState(0);
  const [type, setType] = useState<'residential' | 'commercial' | 'rental' | 'land'>("residential");
  const [status, setStatus] = useState<'active' | 'pending' | 'sold' | 'off-market'>("active");
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [sqft, setSqft] = useState(1500);
  const [brokerage, setBrokerage] = useState("Apex Brokerage");

  const { userId } = useAuth();

  // Subscribe to Firestore collection
  useEffect(() => {
    if (!userId) return;
    return subscribeCollection('properties', setProperties, userId);
  }, [userId]);

  const handleOpenCreate = () => {
    setEditingProperty(null);
    setTitle("");
    setAddress("");
    setCity("");
    setState("CA");
    setPrice(0);
    setType("residential");
    setStatus("active");
    setBedrooms(3);
    setBathrooms(2);
    setSqft(1500);
    setBrokerage("Apex Brokerage");
    setShowModal(true);
  };

  const handleOpenEdit = (p: Property) => {
    setEditingProperty(p);
    setTitle(p.title);
    setAddress(p.address);
    setCity(p.city);
    setState(p.state);
    setPrice(p.price);
    setType(p.type);
    setStatus(p.status);
    setBedrooms(p.bedrooms || 0);
    setBathrooms(p.bathrooms || 0);
    setSqft(p.sqft || 0);
    setBrokerage(p.brokerage);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this property?")) {
      await deleteRecord('properties', id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const mockImage = type === 'commercial' 
      ? "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80"
      : "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80";

    const payload = {
      title, address, city, state, price, type, status, bedrooms, bathrooms, sqft, brokerage,
      image: editingProperty?.image || mockImage
    };

    if (editingProperty) {
      await updateRecord('properties', editingProperty.id, payload);
    } else {
      const newPropId = await addRecord('properties', payload, userId);
      // Auto-provision virtual smart IoT hub environment for the newly created property!
      await addRecord('iot_states', {
        id: newPropId,
        lockState: 'LOCKED',
        temperature: 72,
        thermostatMode: 'COOL',
        lightBrightness: 75,
        lightWarmth: 'WARM',
        currentUsage: 1.84,
        batteryLevel: 98
      }, userId);
    }
    
    setShowModal(false);
  };

  const filtered = properties.filter(p => {
    const matchesSearch = `${p.title || ''} ${p.address || ''} ${p.city || ''}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchesType = filterType === 'all' || p.type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-slate-200 to-slate-400">
            Properties Portfolio
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Browse and manage all physical listings and smart hubs synced with Cloud database.
          </p>
        </div>

        <button 
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 text-background hover:bg-emerald-400 glow-emerald transition-all duration-200"
        >
          <Plus className="h-4.5 w-4.5" />
          Add Property
        </button>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="glass-card rounded-2xl p-4 flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search properties..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9.5 w-full rounded-xl border border-border/85 bg-slate-900/40 pl-10 pr-4 text-xs focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="h-9.5 px-3 rounded-xl border border-border/80 bg-slate-900/40 text-xs font-semibold focus:outline-none"
          >
            <option value="all" className="bg-slate-950">All Statuses</option>
            <option value="active" className="bg-slate-950">Active</option>
            <option value="pending" className="bg-slate-950">Pending</option>
            <option value="sold" className="bg-slate-950">Sold</option>
            <option value="off-market" className="bg-slate-950">Off Market</option>
          </select>

          <select 
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="h-9.5 px-3 rounded-xl border border-border/80 bg-slate-900/40 text-xs font-semibold focus:outline-none"
          >
            <option value="all" className="bg-slate-950">All Types</option>
            <option value="residential" className="bg-slate-950">Residential</option>
            <option value="commercial" className="bg-slate-950">Commercial</option>
            <option value="rental" className="bg-slate-950">Rental</option>
            <option value="land" className="bg-slate-950">Land</option>
          </select>

          <span className="text-xs text-muted-foreground ml-auto lg:ml-0 font-semibold bg-slate-900/30 border border-border/40 px-3 py-2 rounded-xl">
            {filtered.length} listings found
          </span>
        </div>
      </div>

      {/* Properties Display Grid */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map(p => (
          <div key={p.id} className="glass-card rounded-2xl overflow-hidden flex flex-col justify-between group h-[400px]">
            <div>
              <div className="h-44 w-full overflow-hidden relative border-b border-border/40">
                <img 
                  src={p.image} 
                  alt={p.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 text-[9px] font-bold tracking-wider uppercase">
                  <span className="bg-slate-950/80 text-foreground border border-border/60 px-2 py-0.5 rounded backdrop-blur">
                    {p.type}
                  </span>
                </div>

                <div className="absolute top-3 right-3 z-10 text-[9px] font-bold tracking-wider uppercase">
                  <span className={`px-2 py-0.5 rounded border backdrop-blur
                    ${p.status === 'active' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 glow-emerald' : 
                      p.status === 'pending' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-slate-800/80 text-muted-foreground border-border'}
                  `}>
                    {p.status}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-center gap-1.5 text-muted-foreground text-xs">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{p.address}, {p.city}</span>
                </div>
                <h3 className="font-extrabold text-base tracking-tight mt-2 text-foreground truncate group-hover:text-emerald-400 transition-colors">
                  {p.title}
                </h3>
                
                <div className="flex gap-4 mt-3 text-xs text-muted-foreground font-semibold">
                  {p.bedrooms !== undefined && (
                    <span>{p.bedrooms} Beds</span>
                  )}
                  {p.bathrooms !== undefined && (
                    <span>{p.bathrooms} Baths</span>
                  )}
                  {p.sqft !== undefined && (
                    <span>{p.sqft.toLocaleString()} Sq Ft</span>
                  )}
                </div>
              </div>
            </div>

            <div className="px-5 py-4 border-t border-border/40 bg-slate-950/20 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Value</span>
                <p className="text-lg font-black text-emerald-400 leading-none mt-1">
                  ${(p.price || 0).toLocaleString()}{p.type === 'rental' ? '/mo' : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleOpenEdit(p)}
                  className="h-8.5 w-8.5 rounded-lg border border-border/80 hover:border-emerald-500/30 hover:bg-emerald-500/10 text-muted-foreground hover:text-emerald-400 transition-all flex items-center justify-center"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button 
                  onClick={() => handleDelete(p.id)}
                  className="h-8.5 w-8.5 rounded-lg border border-border/80 hover:border-rose-500/30 hover:bg-rose-500/10 text-muted-foreground hover:text-rose-400 transition-all flex items-center justify-center"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center text-xs text-muted-foreground py-12">
            No properties found in database.
          </div>
        )}
      </div>

      {/* Dynamic Modal Dialog */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="glass-panel border border-border/80 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-border/60 bg-slate-950/30 flex items-center justify-between">
              <h3 className="font-extrabold text-base">
                {editingProperty ? 'Edit Property details' : 'Add New Property listing'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-muted-foreground">Title</label>
                <input 
                  type="text" 
                  required
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="3BR Modern Villa in Palo Alto"
                  className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Address</label>
                  <input 
                    type="text" 
                    required
                    value={address} 
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="248 Sheridan Ave"
                    className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">City</label>
                  <input 
                    type="text" 
                    required
                    value={city} 
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Palo Alto"
                    className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Price ($)</label>
                  <input 
                    type="number" 
                    required
                    value={price} 
                    onChange={(e) => setPrice(parseInt(e.target.value) || 0)}
                    className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Type</label>
                  <select 
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none"
                  >
                    <option value="residential">Residential</option>
                    <option value="commercial">Commercial</option>
                    <option value="rental">Rental</option>
                    <option value="land">Land</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Beds</label>
                  <input 
                    type="number" 
                    value={bedrooms} 
                    onChange={(e) => setBedrooms(parseInt(e.target.value) || 0)}
                    className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Baths</label>
                  <input 
                    type="number" 
                    step="0.5"
                    value={bathrooms} 
                    onChange={(e) => setBathrooms(parseFloat(e.target.value) || 0)}
                    className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Sq Ft</label>
                  <input 
                    type="number" 
                    value={sqft} 
                    onChange={(e) => setSqft(parseInt(e.target.value) || 0)}
                    className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Status</label>
                  <select 
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="sold">Sold</option>
                    <option value="off-market">Off Market</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-muted-foreground">Brokerage</label>
                  <input 
                    type="text" 
                    value={brokerage} 
                    onChange={(e) => setBrokerage(e.target.value)}
                    className="h-9.5 w-full rounded-xl border border-border bg-slate-900/40 px-3 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/40 mt-6">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-muted/40 rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-emerald-500 text-background hover:bg-emerald-400 rounded-xl glow-emerald shadow-lg"
                >
                  {editingProperty ? 'Save Changes' : 'Create Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
