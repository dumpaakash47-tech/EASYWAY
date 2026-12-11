import React from 'react';

interface SymbolProps {
  className?: string;
  active?: boolean;
}

/** Custom EasyWay Brand Emblem: Roofline + Smooth Pathway */
export const EasyWayMark = ({ className = 'w-6 h-6' }: { className?: string }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M5 14.5L16 5.5L27 14.5"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 13.5V24.5C9 25.6 9.9 26.5 11 26.5H21C22.1 26.5 23 25.6 23 24.5V13.5"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path
      d="M12.5 26C12.5 21.5 19.5 21.5 19.5 16.5"
      stroke="#F59E0B"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <circle cx="19.5" cy="14.5" r="1.8" fill="#F59E0B" />
  </svg>
);

export const ElectricianSymbol = ({ className = 'w-5 h-5', active }: SymbolProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect
      x="3"
      y="3"
      width="18"
      height="18"
      rx="5"
      fill={active ? 'rgba(255,255,255,0.14)' : '#FEF3C7'}
      stroke="currentColor"
      strokeWidth="1.75"
    />
    <path
      d="M13 6.5L8.5 13H12L11 17.5L15.5 11H12L13 6.5Z"
      fill={active ? '#FCD34D' : '#D97706'}
      stroke={active ? '#FCD34D' : '#B45309'}
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const PlumberSymbol = ({ className = 'w-5 h-5', active }: SymbolProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M4 8H11C13.2 8 15 9.8 15 12V15"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path d="M4 6V10M8 5.5H11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M15 16.5C15 16.5 18 19.2 18 20.8C18 22.1 16.7 23 15 23C13.3 23 12 22.1 12 20.8C12 19.2 15 16.5 15 16.5Z"
      fill={active ? '#FCD34D' : '#D97706'}
    />
  </svg>
);

export const AcRepairSymbol = ({ className = 'w-5 h-5', active }: SymbolProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="8.5"
      fill={active ? 'rgba(255,255,255,0.12)' : '#F0FDFA'}
      stroke="currentColor"
      strokeWidth="1.75"
    />
    <path
      d="M12 6.5V17.5M6.5 12H17.5M8.2 8.2L15.8 15.8M15.8 8.2L8.2 15.8"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <circle cx="12" cy="12" r="2.4" fill={active ? '#FCD34D' : '#D97706'} />
  </svg>
);

export const CarpenterSymbol = ({ className = 'w-5 h-5', active }: SymbolProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Architectural Framing Square */}
    <path
      d="M5 4V19H20V15H9V4H5Z"
      fill={active ? 'rgba(255,255,255,0.16)' : '#FEF3C7'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M13 11L19.5 4.5"
      stroke={active ? '#FCD34D' : '#D97706'}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <circle cx="12.5" cy="11.5" r="1.5" fill={active ? '#FCD34D' : '#D97706'} />
  </svg>
);

export const PainterSymbol = ({ className = 'w-5 h-5', active }: SymbolProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect
      x="5"
      y="4"
      width="13"
      height="5.5"
      rx="2"
      fill={active ? '#FCD34D' : '#D97706'}
      stroke="currentColor"
      strokeWidth="1.6"
    />
    <path
      d="M18 6.8H19.5C20.3 6.8 21 7.5 21 8.3V10.5C21 11.3 20.3 12 19.5 12H12.5C11.7 12 11 12.7 11 13.5V15.5"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <rect
      x="9.2"
      y="15.5"
      width="3.6"
      height="5"
      rx="1.4"
      fill={active ? 'rgba(255,255,255,0.2)' : '#CCFBF1'}
      stroke="currentColor"
      strokeWidth="1.6"
    />
  </svg>
);

export const MechanicSymbol = ({ className = 'w-5 h-5', active }: SymbolProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
      fill={active ? 'rgba(255,255,255,0.14)' : '#F5F5F4'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="6.2" cy="17.8" r="1.4" fill={active ? '#FCD34D' : '#D97706'} />
  </svg>
);

export const CleanerSymbol = ({ className = 'w-5 h-5', active }: SymbolProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Four-point diamond gleam */}
    <path
      d="M11 3L12.8 8.2L18 10L12.8 11.8L11 17L9.2 11.8L4 10L9.2 8.2L11 3Z"
      fill={active ? 'rgba(255,255,255,0.18)' : '#CCFBF1'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <path
      d="M18.5 14L19.4 16.6L22 17.5L19.4 18.4L18.5 21L17.6 18.4L15 17.5L17.6 16.6L18.5 14Z"
      fill={active ? '#FCD34D' : '#D97706'}
    />
  </svg>
);

export const ApplianceSymbol = ({ className = 'w-5 h-5', active }: SymbolProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect
      x="4"
      y="3.5"
      width="16"
      height="17"
      rx="3.5"
      fill={active ? 'rgba(255,255,255,0.12)' : '#FAF8F5'}
      stroke="currentColor"
      strokeWidth="1.75"
    />
    <line x1="4" y1="8.5" x2="20" y2="8.5" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="8" cy="6" r="1.1" fill={active ? '#FCD34D' : '#D97706'} />
    <circle cx="11.5" cy="6" r="1.1" fill="currentColor" />
    <circle
      cx="12"
      cy="14.5"
      r="3.2"
      stroke={active ? '#FCD34D' : '#D97706'}
      strokeWidth="1.8"
    />
  </svg>
);

export const TechnicianSymbol = ({ className = 'w-5 h-5', active }: SymbolProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    {/* Precision Hex Calibration Emblem */}
    <polygon
      points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5"
      fill={active ? 'rgba(255,255,255,0.14)' : '#FEF3C7'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="12"
      r="3"
      fill={active ? '#FCD34D' : '#D97706'}
      stroke="currentColor"
      strokeWidth="1.4"
    />
  </svg>
);

export const OtherServicesSymbol = ({ className = 'w-5 h-5', active }: SymbolProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="4" width="6.5" height="6.5" rx="2" stroke="currentColor" strokeWidth="1.75" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="2" stroke="currentColor" strokeWidth="1.75" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="2" stroke="currentColor" strokeWidth="1.75" />
    <path
      d="M16.75 13.8V19.7M13.8 16.75H19.7"
      stroke={active ? '#FCD34D' : '#D97706'}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export interface ServiceCategoryItem {
  value: string;
  label: string;
  Symbol: React.ComponentType<SymbolProps>;
}

export const SERVICE_CATEGORIES: ServiceCategoryItem[] = [
  { value: 'Electrician', label: 'Electrician', Symbol: ElectricianSymbol },
  { value: 'Plumber', label: 'Plumber', Symbol: PlumberSymbol },
  { value: 'AC Repair Technician', label: 'AC Repair', Symbol: AcRepairSymbol },
  { value: 'Carpenter', label: 'Carpenter', Symbol: CarpenterSymbol },
  { value: 'Painter', label: 'Painter', Symbol: PainterSymbol },
  { value: 'Mechanic', label: 'Mechanic', Symbol: MechanicSymbol },
  { value: 'Cleaner', label: 'Cleaner', Symbol: CleanerSymbol },
  { value: 'Appliance Repair', label: 'Appliances', Symbol: ApplianceSymbol },
  { value: 'Technician', label: 'Technician', Symbol: TechnicianSymbol },
  { value: 'Other Services', label: 'Other Services', Symbol: OtherServicesSymbol },
];

/** Automatically strips any legacy emojis from DB category strings and returns the matching custom SVG symbol */
export const getCategorySymbol = (categoryName: string): React.ComponentType<SymbolProps> => {
  const clean = categoryName.toLowerCase();
  if (clean.includes('electric')) return ElectricianSymbol;
  if (clean.includes('plumb')) return PlumberSymbol;
  if (clean.includes('ac')) return AcRepairSymbol;
  if (clean.includes('carpent')) return CarpenterSymbol;
  if (clean.includes('paint')) return PainterSymbol;
  if (clean.includes('mechan')) return MechanicSymbol;
  if (clean.includes('clean')) return CleanerSymbol;
  if (clean.includes('appliance')) return ApplianceSymbol;
  if (clean.includes('tech')) return TechnicianSymbol;
  return OtherServicesSymbol;
};

/** Cleans any old leading emojis from category names stored in Supabase */
export const formatCategoryLabel = (categoryName: string): string =>
  categoryName.replace(/^[^\p{L}\p{N}]+/u, '').trim() || categoryName;