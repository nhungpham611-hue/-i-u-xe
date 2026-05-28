/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MapPin, Navigation } from 'lucide-react';

interface RouteSimulatorMapProps {
  origin: string;
  destination: string;
  distance: number;
  duration: string;
}

export function RouteSimulatorMap({ origin, destination, distance, duration }: RouteSimulatorMapProps) {
  const isHN = origin.toLowerCase().includes('hà nội') || origin.toLowerCase().includes('hn') || destination.toLowerCase().includes('hà nội');
  const isHCM = origin.toLowerCase().includes('hồ chí minh') || origin.toLowerCase().includes('hcm') || origin.toLowerCase().includes('sài gòn') || destination.toLowerCase().includes('hồ chí minh');

  // Let's draw some gorgeous, stylized glowing points and path to simulate an actual digital GPS dashboard!
  return (
    <div className="relative overflow-hidden rounded-2xl bg-slate-950 border border-slate-800 p-4 min-h-[160px] flex flex-col justify-between text-white shadow-xl">
      {/* Background radial glow */}
      <div className="absolute -right-10 -bottom-10 h-32 w-32 rounded-full bg-blue-500/10 blur-xl" />
      <div className="absolute -left-10 -top-10 h-32 w-32 rounded-full bg-indigo-500/10 blur-xl" />
      
      <div className="flex items-center justify-between border-b border-white/10 pb-2.5 z-10">
        <div className="flex items-center gap-2">
          <Navigation className="h-4 w-4 text-blue-400 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">VNPAY GPS Realtime Route Tracker</span>
        </div>
        {distance > 0 && (
          <div className="flex items-center gap-1.5 bg-blue-500/20 px-2 py-0.5 rounded-full border border-blue-500/30">
            <span className="text-[10px] font-extrabold text-blue-300">{distance} KM</span>
            <span className="w-1 h-1 rounded-full bg-blue-300" />
            <span className="text-[10px] text-blue-200 font-bold">{duration}</span>
          </div>
        )}
      </div>

      {distance === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
          <p className="text-xs text-slate-400 font-medium">Nhập điểm đi và điểm đến cụ thể để định vị vệ tinh</p>
          <div className="mt-2 flex gap-4 text-[10px] text-slate-500 font-mono">
            <span>Lat: --.--</span>
            <span>Lng: --.--</span>
          </div>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 items-center py-3 z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-emerald-400 shrink-0" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">ĐIỂM ĐI (ORIGIN)</p>
              <p className="text-xs font-semibold text-slate-100 truncate w-40" title={origin}>{origin}</p>
            </div>
          </div>

          <div className="relative flex flex-col items-center justify-center px-4 self-stretch min-h-[40px] md:min-h-0">
            {/* Animated dotted connector */}
            <div className="absolute w-full border-t-2 border-dashed border-slate-700 top-1/2 left-0 -translate-y-1/2" />
            <div className="absolute h-1.5 w-1.5 rounded-full bg-blue-500 animate-[ping_1.5s_infinite] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            
            <div className="relative bg-slate-950 px-3 py-1 rounded-md border border-slate-800 text-center">
              <span className="text-[10px] font-mono font-medium tracking-wide text-blue-400 uppercase">
                {isHN ? 'Hanoi Regional Gateway' : isHCM ? 'HCMC Regional Gateway' : 'Provincial Gateway'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-blue-400 shrink-0" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">ĐIỂM ĐẾN (DESTINATION)</p>
              <p className="text-xs font-semibold text-slate-200 truncate w-40" title={destination}>{destination}</p>
            </div>
          </div>
        </div>
      )}

      {distance > 0 && (
        <div className="border-t border-white/5 pt-2 flex justify-between items-center text-[10px] font-mono text-slate-500 z-10">
          <span>PING: 24ms (GPS-ACTIVE)</span>
          <span>ESTIMATED FUEL: {Math.max(1, Math.round(distance * 0.08 * 10) / 10)}L Gasoline</span>
        </div>
      )}
    </div>
  );
}
