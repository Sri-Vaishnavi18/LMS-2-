import { Trade } from '../types';

export const TRADES: Trade[] = [
  { id: 'electrician', icon: 'bolt', name: 'Electrician', native: 'इलेक्ट्रीशियन / ఎలక్ట్రీషియన్', color: '#5B4CFF', bg: 'rgba(91, 76, 255, 0.15)', jobs: '3,420 jobs', salary: '₹24,000/mo' },
  { id: 'plumber', icon: 'plumbing', name: 'Plumber', native: 'प्लंबर / ప్లంబర్', color: '#00D084', bg: 'rgba(0, 208, 132, 0.15)', jobs: '1,850 jobs', salary: '₹22,000/mo' },
  { id: 'warehouse', icon: 'inventory_2', name: 'Warehouse Picker', native: 'वेयरहाउस पिकर', color: '#FFB86B', bg: 'rgba(255, 184, 107, 0.15)', jobs: '5,120 jobs', salary: '₹20,000/mo' },
  { id: 'welder', icon: 'precision_manufacturing', name: 'Welder / Fabricator', native: 'वेल्डर / ವೆಲ್ಡರ್', color: '#FF6B35', bg: 'rgba(255, 107, 53, 0.15)', jobs: '2,100 jobs', salary: '₹26,000/mo' },
  { id: 'mason', icon: 'construction', name: 'Mason / Construction', native: 'राजमिस्त्री / ಮೇಸ್ತ್ರಿ', color: '#6C5CE7', bg: 'rgba(108, 92, 231, 0.15)', jobs: '4,800 jobs', salary: '₹25,000/mo' },
  { id: 'delivery', icon: 'two_wheeler', name: 'Delivery Partner', native: 'डिलीवरी पार्टनर', color: '#01F5A0', bg: 'rgba(1, 245, 160, 0.15)', jobs: '8,200 jobs', salary: '₹23,000/mo' },
  { id: 'housekeeping', icon: 'cleaning_services', name: 'Housekeeping & Facility', native: 'हाउसकीपिंग व सुविधा', color: '#4ADE80', bg: 'rgba(74, 222, 128, 0.15)', jobs: '2,900 jobs', salary: '₹18,000/mo' }
];

export const TRADE_COURSE_MAP: Record<string, { id: string; title: string; moduleCurrent: number; moduleTotal: number; moduleTitle: string; progress: number }> = {
  electrician: {
    id: "track-electric",
    title: "Industrial MCB & 3-Phase Wiring Diagnostics",
    moduleCurrent: 1,
    moduleTotal: 6,
    moduleTitle: "Earthing Pit Resistance & Arc Flash Rules",
    progress: 0
  },
  plumber: {
    id: "track-electric",
    title: "Commercial Pipe Fitting & Hydrostatic Testing",
    moduleCurrent: 1,
    moduleTotal: 5,
    moduleTitle: "PPR-C Hot Water Fusion & Joint Inspection",
    progress: 0
  },
  warehouse: {
    id: "track-logistics",
    title: "Forklift Safety, Order Picking & Barcode SOP",
    moduleCurrent: 1,
    moduleTotal: 5,
    moduleTitle: "Pallet Jack Balancing & Barcode Scanner Setup",
    progress: 0
  },
  welder: {
    id: "track-safety",
    title: "MIG/TIG Welding Shielding & Spark Safety",
    moduleCurrent: 1,
    moduleTotal: 5,
    moduleTitle: "Argon Gas Flow Calibration & Flashburn PPE",
    progress: 0
  },
  mason: {
    id: "track-construction",
    title: "Masonry Standards & Plumb-Bob Accuracy",
    moduleCurrent: 1,
    moduleTotal: 6,
    moduleTitle: "Cement Mortar Ratio & Scaffolding Base",
    progress: 0
  },
  delivery: {
    id: "track-safety",
    title: "Two-Wheeler Defensive Riding & Package Care",
    moduleCurrent: 1,
    moduleTotal: 4,
    moduleTitle: "Emergency Braking & High-Value Delivery Protocol",
    progress: 0
  }
};
