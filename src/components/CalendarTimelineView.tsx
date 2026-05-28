/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar as CalendarIcon, Filter, Layers, Clock, ShieldCheck, MapPin, Search } from 'lucide-react';
import { CarOrder, CARS, DRIVERS, TEAMS } from '../types';

interface CalendarTimelineViewProps {
  orders: CarOrder[];
  onSelectOrder: (order: CarOrder) => void;
}

export function CalendarTimelineView({ orders, onSelectOrder }: CalendarTimelineViewProps) {
  const [calMode, setCalMode] = useState<'week' | 'month'>('week');
  const [baseDate, setBaseDate] = useState<string>(new Date().toISOString().slice(0, 10));
  
  // Local Filter States
  const [filterTeam, setFilterTeam] = useState('');
  const [filterCar, setFilterCar] = useState('');
  const [filterDriver, setFilterDriver] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Helper date calculators
  const getDatesOfWeek = (dateInput: string): Date[] => {
    const base = new Date(dateInput);
    if (isNaN(base.getTime())) return [];
    
    const day = base.getDay(); // 0 is Sunday, 1 is Monday...
    const diffToMonday = day === 0 ? -6 : 1 - day; // calculate displacement to get Monday
    
    const monday = new Date(base);
    monday.setDate(base.getDate() + diffToMonday);
    
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  };

  const getDatesOfMonth = (dateInput: string): Date[] => {
    const base = new Date(dateInput);
    if (isNaN(base.getTime())) return [];
    
    const year = base.getFullYear();
    const month = base.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const dayOfWeek = firstDayOfMonth.getDay(); // 0 Sunday, 1 Mon...
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    
    const startDay = new Date(firstDayOfMonth);
    startDay.setDate(firstDayOfMonth.getDate() + diffToMonday);
    
    // We render standard 42 days grid for full alignment
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(startDay);
      d.setDate(startDay.getDate() + i);
      return d;
    });
  };

  const shiftCalendar = (offset: number) => {
    const current = new Date(baseDate);
    if (calMode === 'week') {
      current.setDate(current.getDate() + offset * 7);
    } else {
      current.setMonth(current.getMonth() + offset);
    }
    setBaseDate(current.toISOString().slice(0, 10));
  };

  const activeDays = calMode === 'week' ? getDatesOfWeek(baseDate) : getDatesOfMonth(baseDate);
  const weekHeaders = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

  // Check if a specific order matches active filter controls
  const isSelected = (item: CarOrder): boolean => {
    if (item.trangThaiLenh === 'Huỷ' || item.trangThaiLenh === 'Từ chối') return false;
    
    if (filterTeam && item.team !== filterTeam) return false;
    if (filterCar && item.xeSuDung !== filterCar) return false;
    if (filterDriver && item.laiXe !== filterDriver) return false;
    if (filterStatus && item.trangThaiLenh !== filterStatus) return false;
    
    return true;
  };

  // Extract date values from items
  const getOrderDateISO = (item: CarOrder): string => {
    try {
      const startStr = item.thoiGianXuatPhat;
      if (!startStr) return '';
      return new Date(startStr).toISOString().slice(0, 10);
    } catch {
      return '';
    }
  };

  // Filter items based on calendars range and selected active filters
  const filterOrdersInRange = (): CarOrder[] => {
    if (activeDays.length === 0) return [];
    
    const startRange = activeDays[0].toISOString().slice(0, 10);
    const endRange = activeDays[activeDays.length - 1].toISOString().slice(0, 10);
    
    return orders.filter(o => {
      const dateISO = getOrderDateISO(o);
      return dateISO >= startRange && dateISO <= endRange && isSelected(o);
    });
  };

  const ordersInRange = filterOrdersInRange();

  // Metrics calculators
  const countTotalReservations = ordersInRange.length;
  const countUniqueCars = new Set(ordersInRange.map(o => o.xeSuDung).filter(Boolean)).size;
  const countUniqueDrivers = new Set(ordersInRange.map(o => o.laiXe).filter(Boolean)).size;

  // Format title
  const getCalendarTitle = (): string => {
    if (activeDays.length === 0) return 'Lịch Xe';
    const first = activeDays[0];
    const last = activeDays[activeDays.length - 1];
    
    if (calMode === 'week') {
      return `Tuần từ ${first.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })} đến ${last.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}`;
    } else {
      const d = new Date(baseDate);
      return `Tháng ${String(d.getMonth() + 1).padStart(2, '0')} năm ${d.getFullYear()}`;
    }
  };

  // Check if a date matches today
  const isTodayDate = (d: Date): boolean => {
    const today = new Date();
    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
  };

  // Standard hours for Weekly display
  const dailyHours = Array.from({ length: 15 }, (_, i) => i + 6); // 06:00 to 20:00

  // Style tags based on states
  const getEventBadgeClass = (status: string): string => {
    switch (status) {
      case 'Mới': return 'bg-yellow-50 text-yellow-700 border-l-[3.5px] border-l-yellow-500 border border-slate-100 hover:bg-yellow-100';
      case 'Đã duyệt': return 'bg-green-50 text-green-700 border-l-[3.5px] border-l-green-600 border border-slate-100 hover:bg-green-100';
      case 'Đang thực hiện': return 'bg-cyan-50 text-cyan-800 border-l-[3.5px] border-l-cyan-550 border border-slate-100 hover:bg-cyan-100';
      case 'Hoàn thành': return 'bg-slate-50 text-slate-600 border-l-[3.5px] border-l-slate-400 border border-slate-100 hover:bg-slate-100';
      default: return 'bg-slate-50 text-slate-500 border-l-slate-300';
    }
  };

  return (
    <div className="space-y-5">
      
      {/* Filters and Search panel (Point 11, Fixed filters layout) */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-md">
        <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-2.5">
          <Filter className="h-4 w-4 text-blue-600" />
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-800">Bộ lọc điều hành nhanh</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Nhóm công tác</label>
            <select 
              value={filterTeam} 
              onChange={(e) => setFilterTeam(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 transition-all"
            >
              <option value="">-- Tất cả Team --</option>
              {TEAMS.map((t, i) => <option key={i} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Phương tiện xe</label>
            <select 
              value={filterCar} 
              onChange={(e) => setFilterCar(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 transition-all"
            >
              <option value="">-- Tất cả Xe --</option>
              {CARS.map((c, i) => <option key={i} value={c.name}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Tài xế cầm lái</label>
            <select 
              value={filterDriver} 
              onChange={(e) => setFilterDriver(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 transition-all"
            >
              <option value="">-- Tất cả Tài xế --</option>
              {DRIVERS.map((d, i) => <option key={i} value={d.name}>{d.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Trạng thái duyệt</label>
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 transition-all"
            >
              <option value="">-- Trạng thái --</option>
              <option value="Mới">Mới (Chờ duyệt)</option>
              <option value="Đã duyệt">Đã duyệt (Gán xe)</option>
              <option value="Đang thực hiện">Đang thực hiện</option>
              <option value="Hoàn thành">Hoàn thành</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Ngày sử dụng gốc</label>
            <input 
              type="date"
              value={baseDate}
              onChange={(e) => e.target.value && setBaseDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/50 px-2 py-1 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">Chế độ hiển thị</label>
            <select 
              value={calMode} 
              onChange={(e) => setCalMode(e.target.value as 'week' | 'month')}
              className="mt-1 w-full rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-blue-800 outline-none focus:border-blue-500 transition-all"
            >
              <option value="week">📅 Xem Lịch Tuần</option>
              <option value="month">🗓️ Xem Lịch Tháng</option>
            </select>
          </div>

        </div>
      </div>

      {/* Metrics board summary (Point 8, Point 11) */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-250/60 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider">TỔNG LỊCH XE ĐÃ ĐẶT</span>
            <span className="text-xl md:text-2xl font-black text-slate-900 font-mono mt-0.5 block">{countTotalReservations} lượt</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            {countTotalReservations}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-250/60 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider">SỐ LƯỢNG XE ĐI PHỐI</span>
            <span className="text-xl md:text-2xl font-black text-slate-900 font-mono mt-0.5 block">{countUniqueCars} xe</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-bold">
            {countUniqueCars}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-250/60 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider">TÀI XẾ ĐƯỢC PHÂN LỊCH</span>
            <span className="text-xl md:text-2xl font-black text-slate-900 font-mono mt-0.5 block">{countUniqueDrivers} lái xe</span>
          </div>
          <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            {countUniqueDrivers}
          </div>
        </div>
      </div>

      {/* Main Calendar Board Grid */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-md p-4 space-y-4">
        
        {/* Navigation Toolbar */}
        <div className="flex items-center justify-between flex-wrap gap-3 border-b border-slate-100 pb-3">
          <button 
            type="button" 
            onClick={() => shiftCalendar(-1)}
            className="px-4 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all"
          >
            ← Kỳ trước
          </button>
          
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-blue-600" />
            <h4 className="text-sm md:text-base font-black text-slate-800 tracking-tight text-center">{getCalendarTitle()}</h4>
          </div>

          <button 
            type="button" 
            onClick={() => shiftCalendar(1)}
            className="px-4 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all"
          >
            Kỳ sau →
          </button>
        </div>

        {/* 1. WEEK VIEW IMPLEMENTATION: vertical coordinate (Time scale) / horizontal (Monday -> Sunday) */}
        {calMode === 'week' ? (
          <div className="overflow-x-auto">
            <div className="min-width-[1000px] border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
              
              {/* Columns Header (Monday to Sunday) */}
              <div className="grid grid-cols-8 bg-blue-700 text-white font-extrabold text-xs text-center">
                <div className="py-3 bg-blue-800/90 border-r border-blue-600 flex items-center justify-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-blue-200" />
                  <span>Giờ chạy</span>
                </div>
                {activeDays.map((day, idx) => {
                  const dayISO = day.toISOString().slice(0, 10);
                  const isCurrent = isTodayDate(day);
                  return (
                    <div 
                      key={idx} 
                      className={`py-2.5 border-r border-blue-600 flex flex-col justify-center items-center ${
                        isCurrent ? 'bg-blue-900 border-b-2 border-b-emerald-400' : ''
                      }`}
                    >
                      <span className="font-extrabold">{weekHeaders[idx]}</span>
                      <span className="text-[10px] text-blue-200 font-medium font-mono">{day.toLocaleDateString('vi-VN', {day: '2-digit', month: '2-digit'})}</span>
                    </div>
                  );
                })}
              </div>

              {/* Rows hour coordinates */}
              <div className="divide-y divide-slate-100">
                {dailyHours.map((hourValue) => {
                  return (
                    <div key={hourValue} className="grid grid-cols-8 align-stretch min-h-[86px]">
                      {/* Hour column cell */}
                      <div className="bg-slate-50/80 border-r border-slate-100 py-3 text-center text-xs font-black text-slate-500 flex items-center justify-center font-mono">
                        {String(hourValue).padStart(2, '0')}:00
                      </div>

                      {/* Day values */}
                      {activeDays.map((day, dayIdx) => {
                        const dayISO = day.toISOString().slice(0, 10);
                        const isCurrent = isTodayDate(day);

                        // Find any bookings for this specific date & hour range (start matches hourValue)
                        const matchingOrders = orders.filter(item => {
                          if (item.trangThaiLenh === 'Huỷ' || item.trangThaiLenh === 'Từ chối') return false;
                          const dISO = getOrderDateISO(item);
                          if (dISO !== dayISO) return false;

                          // Compute start hour
                          try {
                            const hr = new Date(item.thoiGianXuatPhat).getHours();
                            return hr === hourValue;
                          } catch {
                            return false;
                          }
                        }).filter(isSelected);

                        return (
                          <div 
                            key={dayIdx} 
                            className={`p-1.5 border-r border-slate-100 flex flex-col gap-1 shrink-0 ${
                              isCurrent ? 'bg-blue-50/20' : ''
                            }`}
                          >
                            {matchingOrders.map(order => (
                              <div 
                                key={order.id}
                                onClick={() => onSelectOrder(order)}
                                className={`p-2 rounded-xl text-[10px] leading-relaxed cursor-pointer font-medium space-y-1 transition-all hover:scale-[1.02] shadow-sm ${getEventBadgeClass(order.trangThaiLenh)}`}
                                title={`${order.diemDi} -> ${order.diemDen}\nGhi chú: ${order.ghiChu || 'Trống'}`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-extrabold text-slate-800 truncate block">
                                    🚗 {order.xeSuDung || 'Chưa gán xe'}
                                  </span>
                                  <span className="font-mono text-[9px] px-1 bg-white/60 rounded text-slate-700 font-extrabold shrink-0">
                                    {order.cheDoUuTien}
                                  </span>
                                </div>
                                
                                <p className="text-slate-600 truncate block">🤵 {order.laiXe || 'Đang duyệt'}</p>
                                <p className="text-slate-500 font-semibold truncate block">👤 {order.nguoiDeNghi.split('@')[0]} - {order.team}</p>
                                
                                <div className="text-[9px] font-semibold text-slate-600 bg-white/70 p-1 rounded">
                                  <p className="truncate block font-bold border-b border-dotted border-slate-200 pb-0.5">📍 {order.diemDen}</p>
                                  <p className="font-bold text-blue-700 mt-0.5 font-mono">⏱️ {new Date(order.thoiGianXuatPhat).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})} - {new Date(order.thoiGianKetThuc).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</p>
                                </div>
                                
                                {order.keHoachDiem1 && (
                                  <p className="text-[9px] italic text-[11px] truncate block text-indigo-700 font-semibold">① {order.keHoachDiem1}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        );
                      })}

                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        ) : (
          /* 2. MONTH VIEW GRID (42 boxes layout) */
          <div className="grid grid-cols-7 gap-2">
            {/* Short headers */}
            {weekHeaders.map((head, idx) => (
              <div key={idx} className="bg-slate-150 py-2 rounded-xl text-center text-xs font-extrabold text-slate-700">
                {head}
              </div>
            ))}

            {/* Matrix of days */}
            {activeDays.map((day, dIdx) => {
              const dayISO = day.toISOString().slice(0, 10);
              const isCurrent = isTodayDate(day);
              const belongsToCurrentMonth = day.getMonth() === new Date(baseDate).getMonth();

              // Get matching items for page day
              const dayOrders = orders.filter(item => {
                const itemISO = getOrderDateISO(item);
                return itemISO === dayISO && isSelected(item);
              });

              return (
                <div 
                  key={dIdx}
                  className={`min-h-[100px] p-2 rounded-2xl border flex flex-col gap-1 transition-all ${
                    isCurrent ? 'bg-blue-50 border-blue-500 shadow-md' : 'bg-slate-50/50 border-slate-200'
                  } ${!belongsToCurrentMonth ? 'opacity-40' : ''}`}
                >
                  <span className={`text-xs font-black font-mono block ${
                    isCurrent ? 'text-blue-600 font-extrabold' : 'text-slate-600'
                  }`}>
                    {day.getDate()}
                  </span>

                  <div className="flex-1 space-y-1 overflow-y-auto max-h-[85px] scrollbar-thin">
                    {dayOrders.map(order => (
                      <div 
                        key={order.id}
                        onClick={() => onSelectOrder(order)}
                        className={`p-1.5 rounded-lg text-[9px] truncate block cursor-pointer transition-all hover:scale-102 ${getEventBadgeClass(order.trangThaiLenh)}`}
                        title={`${order.xeSuDung} - ${order.laiXe}\nLộ trình: ${order.diemDi} -> ${order.diemDen}`}
                      >
                        <span className="font-extrabold block">🚗 {order.xeSuDung || 'Đang duyệt'}</span>
                        <span className="block font-medium text-slate-500 font-mono">⏱️ {new Date(order.thoiGianXuatPhat).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

          </div>
        )}

      </div>
    </div>
  );
}
