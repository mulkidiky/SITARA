import { useState } from 'react';
import { BookOpen, UserCheck, Calendar, Wallet } from 'lucide-react';
import { Officer } from '../types';

interface HeaderProps {
  currentOfficer: Officer;
  officers: Officer[];
  onOfficerChange: (officer: Officer) => void;
  systemTime: string;
}

export default function Header({ currentOfficer, officers, onOfficerChange, systemTime }: HeaderProps) {
  const [showDropdown, setShowDropdown] = useState(false);

  // Format UTC time into a comfortable Arabic/Indonesian local string
  const formattedDate = () => {
    try {
      const d = new Date(systemTime);
      return d.toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Minggu, 24 Mei 2026';
    }
  };

  return (
    <header className="relative bg-brand-green text-white border-b-4 border-brand-gold shadow-lg" id="app-header">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 z-10 relative">
        <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-brand-green font-bold text-xl border-2 border-brand-gold shrink-0 shadow-sm">
            <BookOpen className="h-6 w-6 text-brand-green" />
          </div>
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <span className="bg-brand-gold/20 text-brand-gold font-mono text-[9px] tracking-widest px-2.5 py-0.5 rounded uppercase border border-brand-gold/30 font-bold shadow-sm">
                Sistem Tabungan Santri (SITARA)
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-bold tracking-tight uppercase leading-none mt-1">
              Pondok Pesantren Salafiyah Syafi'iyah
            </h1>
            <p className="text-xs text-white/80 uppercase tracking-widest mt-1">
              Jatisono • Gajah • Demak
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 w-full md:w-auto">
          {/* Live Clock / Calendar Badge */}
          <div className="flex items-center gap-2 bg-brand-green-dark bg-black/15 px-4 py-2 rounded text-xs text-white/90 border border-white/10 shadow-inner font-semibold">
            <Calendar className="h-4 w-4 text-brand-gold" />
            <span className="font-medium tracking-wide">{formattedDate()}</span>
          </div>

          {/* Active Officer Selector */}
          <div className="relative">
            <button
              id="officer-dropdown"
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2.5 bg-brand-gold hover:bg-brand-gold/90 text-brand-green font-bold px-4 py-2 rounded border border-brand-gold shadow cursor-pointer transition-all text-xs"
            >
              <UserCheck className="h-4 w-4 shrink-0 text-brand-green" />
              <div className="text-left leading-tight max-w-[160px] truncate">
                <span className="block text-[8px] uppercase tracking-wider opacity-75">Admin Keuangan</span>
                <span className="block truncate font-bold text-brand-green">{currentOfficer.nama}</span>
              </div>
            </button>

            {showDropdown && (
              <>
                <div 
                  className="fixed inset-0 z-20" 
                  onClick={() => setShowDropdown(false)}
                />
                <div className="absolute right-0 mt-2 z-30 w-72 origin-top-right rounded bg-white text-gray-950 shadow-2xl border border-slate-200 ring-4 ring-black/5 divide-y divide-slate-100 animate-in fade-in slide-in-from-top-2 duration-100">
                  <div className="px-4 py-3 bg-slate-50">
                    <p className="text-xs font-bold text-brand-green flex items-center gap-1.5 uppercase tracking-wider">
                      <Wallet className="w-3.5 h-3.5" /> Ganti Petugas Keuangan
                    </p>
                    <p className="text-[10px] text-gray-500 mt-1">
                      Setiap pencatatan setoran & penarikan akan menggunakan otorisasi petugas terpilih demi akuntabilitas buku kas.
                    </p>
                  </div>
                  <div className="py-1 max-h-64 overflow-y-auto">
                    {officers.map((off) => (
                      <button
                        key={off.id}
                        onClick={() => {
                          onOfficerChange(off);
                          setShowDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-3 text-xs hover:bg-slate-50 flex items-center justify-between transition-colors ${
                          currentOfficer.id === off.id ? 'bg-slate-50 font-bold border-l-4 border-brand-green text-brand-green' : 'text-gray-700'
                        }`}
                      >
                        <div>
                          <p className="font-semibold block">{off.nama}</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">{off.jabatan}</p>
                        </div>
                        {currentOfficer.id === off.id && (
                          <span className="bg-brand-green text-white text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">
                            Aktif
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
