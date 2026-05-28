/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Calculator, CircleDollarSign, Compass, Gauge } from 'lucide-react';
import { CarOrder } from '../types';

interface DriverUpdateModalProps {
  isOpen: boolean;
  order: CarOrder | null;
  onClose: () => void;
  onSubmit: (orderId: string, updatedFields: Partial<CarOrder>) => void;
}

export function DriverUpdateModal({ isOpen, order, onClose, onSubmit }: DriverUpdateModalProps) {
  const [kmStart, setKmStart] = useState<number>(0);
  const [kmEnd, setKmEnd] = useState<number>(0);
  
  const [tollFee, setTollFee] = useState<number>(0);
  const [parkingFee, setParkingFee] = useState<number>(0);
  const [repairFee, setRepairFee] = useState<number>(0);
  const [otherFee, setOtherFee] = useState<number>(0);

  useEffect(() => {
    if (order) {
      setKmStart(order.kmTruocKhiDi || 12000);
      setKmEnd(order.kmKhiKetThuc || 12000 + Math.ceil(order.kmCuoiCung));
      setTollFee(order.phiCauDuong || 0);
      setParkingFee(order.phiGuiXe || 0);
      setRepairFee(order.chiPhiSuaChua || 0);
      setOtherFee(order.chiPhiKhac || 0);
    }
  }, [order]);

  if (!isOpen || !order) return null;

  // Real-time calculations
  const actualKm = Math.max(0, kmEnd - kmStart);
  const totalCost = tollFee + parkingFee + repairFee + otherFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (kmEnd < kmStart) {
      alert('Lỗi: Chỉ số KM kết thúc không được nhỏ hơn chỉ số KM trước khi đi.');
      return;
    }

    const updatedData: Partial<CarOrder> = {
      trangThaiLenh: 'Hoàn thành',
      kmTruocKhiDi: kmStart,
      kmKhiKetThuc: kmEnd,
      soKmThucTe: actualKm,
      phiCauDuong: tollFee,
      phiGuiXe: parkingFee,
      chiPhiSuaChua: repairFee,
      chiPhiKhac: otherFee,
      tongChiPhi: totalCost
    };

    onSubmit(order.id, updatedData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-[scaleUp_0.15s_ease-out]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-6 py-4 flex items-center justify-between border-b border-blue-700">
          <div className="flex items-center gap-2.5">
            <Gauge className="h-5 w-5 text-blue-200" />
            <div>
              <h2 className="text-base font-bold">Cập Nhật Hành Trình Thực Tế</h2>
              <p className="text-xs text-blue-100">Căn cứ sổ dặm & đối soát chi phí (Mã: {order.id})</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50">
          
          {/* Section 1: Mileage Counters */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-extrabold text-indigo-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <Compass className="h-3.5 w-3.5" />
              SỔ GHI SỐ DẶM ĐỒNG HỒ XE (ODOMETER)
            </h3>

            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase">Km lúc bắt đầu đi *</label>
                <input 
                  type="number"
                  min={0}
                  value={kmStart}
                  onChange={(e) => setKmStart(Math.max(0, parseInt(e.target.value) || 0))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-500 text-slate-800 font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase">Km lúc kết thúc kết thúc *</label>
                <input 
                  type="number"
                  min={0}
                  value={kmEnd}
                  onChange={(e) => setKmEnd(Math.max(0, parseInt(e.target.value) || 0))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-500 text-slate-800 font-semibold"
                  required
                />
              </div>
            </div>

            <div className="bg-indigo-50 p-3 rounded-lg flex items-center justify-between border border-indigo-100 text-xs">
              <span className="font-bold text-indigo-800">Số KM thực tế đã đi:</span>
              <span className="text-sm font-black text-indigo-950 font-mono">{actualKm} KM</span>
            </div>
            <p className="text-[10px] text-slate-400 italic">Hành trình Google tính: {order.kmCuoiCung} km</p>
          </div>

          {/* Section 2: Expense trackers */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-extrabold text-blue-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
              <CircleDollarSign className="h-3.5 w-3.5" />
              CHI PHÍ HÀNH TRÌNH PHÁT SINH (VNĐ)
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Phí cầu đường / trạm</label>
                <input 
                  type="number"
                  min={0}
                  step={1000}
                  value={tollFee}
                  onChange={(e) => setTollFee(Math.max(0, parseInt(e.target.value) || 0))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Phí gửi xe bãi</label>
                <input 
                  type="number"
                  min={0}
                  step={1000}
                  value={parkingFee}
                  onChange={(e) => setParkingFee(Math.max(0, parseInt(e.target.value) || 0))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Bảo dưỡng sửa chữa / Xăng</label>
                <input 
                  type="number"
                  min={0}
                  step={1000}
                  value={repairFee}
                  onChange={(e) => setRepairFee(Math.max(0, parseInt(e.target.value) || 0))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase">Chi phí phụ trợ / Khác</label>
                <input 
                  type="number"
                  min={0}
                  step={1000}
                  value={otherFee}
                  onChange={(e) => setOtherFee(Math.max(0, parseInt(e.target.value) || 0))}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500 font-semibold"
                />
              </div>
            </div>

            <div className="bg-emerald-50 p-3 rounded-lg flex items-center justify-between border border-emerald-100 text-xs mt-1">
              <span className="font-extrabold text-emerald-800">Tổng chi phí chuyến đi:</span>
              <span className="text-base font-black text-emerald-950 font-mono">
                {totalCost.toLocaleString('vi-VN')} đ
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Các chứng từ vé phuy, hóa đơn cần đính kèm khi bàn giao đối soát giấy.</p>
          </div>

          <div className="pt-2">
            <button 
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3 px-4 rounded-xl shadow-lg transition-all text-xs uppercase"
            >
              Lưu Kết Thúc Hành Trình & Hoàn Thành Lệnh
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
