/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, AlertTriangle, User, Car, Calendar, CreditCard, MailOpen, Trash2 } from 'lucide-react';
import { CarOrder, CARS, DRIVERS, OrderStatus } from '../types';

interface AdminDispatchModalProps {
  isOpen: boolean;
  order: CarOrder | null;
  allOrders: CarOrder[];
  onClose: () => void;
  onApprove: (orderId: string, assignedCar: string, plate: string, driver: string, driverEmail: string) => void;
  onReject: (orderId: string, reason: string) => void;
}

export function AdminDispatchModal({ isOpen, order, allOrders, onClose, onApprove, onReject }: AdminDispatchModalProps) {
  const [selectedCar, setSelectedCar] = useState('');
  const [selectedDriver, setSelectedDriver] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejectMode, setIsRejectMode] = useState(false);
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);

  // Auto-find plate number when car is selected
  const activeCarPlate = CARS.find(c => c.name === selectedCar)?.plate || '';
  const activeDriverObj = DRIVERS.find(d => d.name === selectedDriver);

  // Reset variables when active order changes
  useEffect(() => {
    if (order) {
      setSelectedCar(order.xeSuDung || CARS[0].name);
      setSelectedDriver(order.laiXe || DRIVERS[0].name);
      setRejectionReason('');
      setIsRejectMode(false);
      setConflictWarning(null);
    }
  }, [order]);

  // Real-time schedule conflict check helper
  useEffect(() => {
    if (!order || !selectedCar || !selectedDriver) {
      setConflictWarning(null);
      return;
    }

    const currentStart = new Date(order.thoiGianXuatPhat).getTime();
    const currentEnd = new Date(order.thoiGianKetThuc).getTime();

    if (isNaN(currentStart) || isNaN(currentEnd)) {
      setConflictWarning(null);
      return;
    }

    const plate = CARS.find(c => c.name === selectedCar)?.plate || '';

    // Walk through all other orders to find overlap
    const conflict = allOrders.find(item => {
      // Ignore itself and deleted/cancelled items
      if (item.id === order.id) return false;
      if (item.trangThaiLenh === 'Huỷ' || item.trangThaiLenh === 'Từ chối') return false;

      const itemStart = new Date(item.thoiGianXuatPhat).getTime();
      const itemEnd = new Date(item.thoiGianKetThuc).getTime();

      if (isNaN(itemStart) || isNaN(itemEnd)) return false;

      // Time overlap check: startA < endB and startB < endA
      const timeOverlaps = currentStart < itemEnd && itemStart < currentEnd;
      if (!timeOverlaps) return false;

      // Check if same vehicle or driver is allocated
      const sameCar = item.bienSo === plate;
      const sameDriver = item.laiXe === selectedDriver;

      return sameCar || sameDriver;
    });

    if (conflict) {
      setConflictWarning(
        `⚠️ TRÙNG LỊCH: ${conflict.laiXe === selectedDriver ? `Lái xe [${selectedDriver}]` : `Xe [${selectedCar} - ${activeCarPlate}]`} đang bận di chuyển tuyến [${conflict.diemDi.length > 25 ? conflict.diemDi.slice(0, 25) + '...' : conflict.diemDi} ➜ ${conflict.diemDen.length > 25 ? conflict.diemDen.slice(0, 25) + '...' : conflict.diemDen}] cho lệnh ${conflict.id} (Từ ${new Date(conflict.thoiGianXuatPhat).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})} đến ${new Date(conflict.thoiGianKetThuc).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit', day: '2-digit', month: '2-digit'})})`
      );
    } else {
      setConflictWarning(null);
    }
  }, [order, selectedCar, selectedDriver, allOrders, activeCarPlate]);

  if (!isOpen || !order) return null;

  const handleApproveClick = () => {
    if (!selectedCar) {
      alert('Vui lòng chọn Xe sử dụng.');
      return;
    }
    if (!selectedDriver) {
      alert('Vui lòng phân lái xe phục vụ.');
      return;
    }
    if (conflictWarning && !window.confirm('Cảnh báo: Xe hoặc lái xe này đang bị trùng giờ hành trình. Bạn có chắc chắn vẫn muốn phê duyệt?')) {
      return;
    }

    onApprove(
      order.id,
      selectedCar,
      activeCarPlate,
      selectedDriver,
      activeDriverObj?.email || 'driver@vnpay.vn'
    );
  };

  const handleRejectClick = () => {
    if (!rejectionReason.trim()) {
      alert('Vui lòng nhập lý do từ chối cụ thể để gửi email phản hồi.');
      return;
    }
    onReject(order.id, rejectionReason);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-[scaleUp_0.2s_ease-out]">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-blue-400" />
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider">Bảng Duyệt Lệnh Hệ Thống Admin</h2>
              <p className="text-xs text-slate-400">Mã lệnh: {order.id}</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1.5 rounded-full hover:bg-slate-850 text-slate-400 hover:text-white transition-all"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Dispatch content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50">
          
          {/* Order Brief Info */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <h4 className="text-xs font-extrabold text-blue-600 uppercase tracking-widest border-b border-slate-100 pb-1.5">
              ĐỊA CHỈ & LỊCH TRÌNH YÊU CẦU
            </h4>
            <div className="text-xs space-y-2 text-slate-700">
              <p><b>Bộ phận:</b> {order.phongBoPhan} ({order.team})</p>
              <p><b>Lộ trình:</b> <span className="text-slate-900 font-semibold">{order.diemDi}</span> ➔ <span className="text-slate-900 font-semibold">{order.diemDen}</span></p>
              <p><b>Giờ chạy dự kiến:</b> <span className="text-blue-700 font-bold">{new Date(order.thoiGianXuatPhat).toLocaleString('vi-VN')}</span> ➜ <span className="text-blue-700 font-bold">{new Date(order.thoiGianKetThuc).toLocaleString('vi-VN')}</span></p>
              <p><b>Số dặm dự trữ:</b> <span className="font-bold text-indigo-700">{order.kmCuoiCung} km ({order.thoiGianDuKien})</span></p>
              <p><b>SLA phân hạng:</b> <span className="px-1.5 py-0.5 rounded bg-blue-150 text-blue-800 font-mono font-extrabold">{order.cheDoUuTien}</span> | <b>Điểm:</b> {order.diemUuTien}/100</p>
              {order.ghiChu && <p className="bg-amber-50 p-2 rounded-lg border border-amber-100 italic"><b>Ghi chú:</b> {order.ghiChu}</p>}
            </div>
          </div>

          {/* Dynamic Conflict Warning Banner if conflict exists */}
          {conflictWarning && (
            <div className="bg-red-50 border border-red-200 p-4 rounded-2xl text-xs text-red-800 flex items-start gap-2.5 shadow-md">
              <AlertTriangle className="h-5 w-5 text-red-500 shrink-0 mt-0.5 animate-bounce" />
              <div className="space-y-1">
                <span className="font-extrabold text-red-950 uppercase block">Cảnh báo: Phát hiện Trùng lịch xe/tài xế!</span>
                <p className="font-semibold text-red-800 leading-relaxed">{conflictWarning}</p>
                <p className="text-[10px] text-red-600">Admin cần phối hợp đổi phương án xe hoặc nhờ lái xe khác để tối ưu thời gian.</p>
              </div>
            </div>
          )}

          {/* Form Actions view toggles */}
          {!isRejectMode ? (
            <div className="space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest border-b border-light pb-2 flex items-center gap-1.5">
                  <Car className="h-4 w-4 text-blue-600" />
                  PHÂN BỔ XE & LÁI XE PHỤC VỤ
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase">1. Chọn loại xe sử dụng</label>
                    <select 
                      value={selectedCar}
                      onChange={(e) => setSelectedCar(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 font-semibold outline-none focus:border-blue-500"
                    >
                      {CARS.map((car, idx) => (
                        <option key={idx} value={car.name}>{car.name} ({car.plate})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase">Biển số tự khớp</label>
                    <input 
                      type="text" 
                      value={activeCarPlate}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-sm text-slate-600 font-extrabold cursor-not-allowed outline-none"
                      readOnly
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase">2. Phân công tài xế liên hệ</label>
                    <select 
                      value={selectedDriver}
                      onChange={(e) => setSelectedDriver(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 font-semibold outline-none focus:border-blue-500"
                    >
                      {DRIVERS.map((driver, idx) => (
                        <option key={idx} value={driver.name}>{driver.name} ({driver.phone})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase">Email Lái xe (Tự khớp)</label>
                    <input 
                      type="text" 
                      value={activeDriverObj?.email || ''}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-sm text-slate-600 font-medium cursor-not-allowed outline-none"
                      readOnly
                    />
                  </div>
                </div>
              </div>

              {/* Action grid (Duyệt vs Từ Chối) */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsRejectMode(true)}
                  className="bg-red-50 hover:bg-red-100 text-red-700 font-extrabold py-3 px-4 rounded-xl border border-red-200 transition-all text-xs uppercase"
                >
                  ❌ Từ chối cấp xe
                </button>
                <button 
                  type="button"
                  onClick={handleApproveClick}
                  className="bg-green-600 hover:bg-green-700 text-white font-extrabold py-3 px-4 rounded-xl shadow-lg shadow-green-600/15 transition-all text-xs uppercase"
                >
                  ✅ Xác nhận Duyệt lệnh
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white p-5 rounded-2xl border border-red-200 shadow-sm space-y-4">
              <h4 className="text-xs font-extrabold text-red-700 uppercase tracking-widest border-b border-red-100 pb-2">
                NHẬP LÝ DO TỪ CHỐI DUYỆT LỆNH
              </h4>
              <p className="text-xs text-slate-500">Người đặt lệnh và hòm thư Admin sẽ nhận được email thông báo lý do.</p>
              
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase">Lý do cụ thể *</label>
                <textarea 
                  rows={4}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Nhập lý do chi tiết (Ví dụ: xe bận tuyến Hải Phòng P1, không đủ xe dự trữ, hoặc vượt quá SLA cho phép...)"
                  className="mt-1.5 w-full rounded-xl border border-red-200 bg-red-50/10 px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-red-500/15 focus:border-red-500"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsRejectMode(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs"
                >
                  Quay lại
                </button>
                <button 
                  type="button"
                  onClick={handleRejectClick}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-extrabold py-2.5 px-4 rounded-xl shadow-lg transition-all text-xs uppercase"
                >
                  Gửi Từ Chối & reply email
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
