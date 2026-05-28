/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Calculator, Info, ShieldAlert, Sparkles, Building2 } from 'lucide-react';
import { CarOrder, DEPARTMENTS, TEAMS, PURPOSES, DRIVERS } from '../types';
import { estimateRouteDistance, evaluateOrderPriority } from '../utils/distance';
import { RouteSimulatorMap } from './RouteSimulatorMap';

interface CreateOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newOrder: CarOrder) => void;
}

export function CreateOrderModal({ isOpen, onClose, onSubmit }: CreateOrderModalProps) {
  // Form State
  const [phongBoPhan, setPhongBoPhan] = useState(DEPARTMENTS[0]);
  const [team, setTeam] = useState(TEAMS[0]);
  const [nguoiDeNghi, setNguoiDeNghi] = useState(localStorage.getItem('vnpay_user_email') || 'nhung.pham611@gmail.com');
  const [sdtLienHe, setSdtLienHe] = useState('0912345678');
  const [mucDichCongTac, setMucDichCongTac] = useState(PURPOSES[0]);
  const [diemDi, setDiemDi] = useState('Toà nhà VNPAY, 22 Láng Hạ, Đống Đa, Hà Nội');
  const [diemDen, setDiemDen] = useState('');
  
  const [thoiGianXuatPhat, setThoiGianXuatPhat] = useState('');
  const [thoiGianKetThuc, setThoiGianKetThuc] = useState('');
  
  const [kmGoogle, setKmGoogle] = useState(0);
  const [kmDieuChinh, setKmDieuChinh] = useState<string>('');
  const [thoiGianDuKien, setThoiGianDuKien] = useState('');
  
  const [soDonViHenGap, setSoDonViHenGap] = useState(0);
  const [soNhanSuDiCung, setSoNhanSuDiCung] = useState(1);
  const [keHoachDiem1, setKeHoachDiem1] = useState('');
  const [keHoachDiem2, setKeHoachDiem2] = useState('');
  const [keHoachDiem3, setKeHoachDiem3] = useState('');
  const [ghiChu, setGhiChu] = useState('');

  // Auto-computed Priority SLA Metrics
  const [priorityLevel, setPriorityLevel] = useState<'P1' | 'P2' | 'P3' | 'P2-Lite'>('P2-Lite');
  const [priorityScore, setPriorityScore] = useState(55);
  const [canhBaoRule, setCanhBaoRule] = useState('');
  const [dieuKienDuyet, setDieuKienDuyet] = useState('');
  const [chienLuocDieuPhoi, setChienLuocDieuPhoi] = useState('');
  const [warningsList, setWarningsList] = useState<string[]>([]);

  // Validation feedback
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  // Auto calculate estimated KM & timing on from/to inputs
  useEffect(() => {
    if (diemDi && diemDen && diemDi.trim().length >= 8 && diemDen.trim().length >= 8) {
      const res = estimateRouteDistance(diemDi, diemDen);
      if (res.ok) {
        setKmGoogle(res.km);
        setThoiGianDuKien(res.duration);
      } else {
        setKmGoogle(0);
        setThoiGianDuKien('');
      }
    } else {
      setKmGoogle(0);
      setThoiGianDuKien('');
    }
  }, [diemDi, diemDen]);

  // Compute final KM for formulas
  const finalKm = kmDieuChinh !== '' && !isNaN(Number(kmDieuChinh)) ? Number(kmDieuChinh) : kmGoogle;

  // Realtime SLA re-evaluation
  useEffect(() => {
    const dummyOrder: Partial<CarOrder> = {
      kmGoogle,
      kmDieuChinh: kmDieuChinh !== '' ? Number(kmDieuChinh) : undefined,
      kmCuoiCung: finalKm,
      thoiGianXuatPhat,
      soDonViHenGap,
      soNhanSuDiCung,
      keHoachDiem1,
      keHoachDiem2,
      keHoachDiem3
    };

    const evalRes = evaluateOrderPriority(dummyOrder);
    setPriorityLevel(evalRes.level);
    setPriorityScore(evalRes.score);
    setCanhBaoRule(evalRes.warning);
    setDieuKienDuyet(evalRes.condition);
    setChienLuocDieuPhoi(evalRes.strategy);
    setWarningsList(evalRes.warningsArray);
  }, [kmGoogle, kmDieuChinh, finalKm, thoiGianXuatPhat, soDonViHenGap, soNhanSuDiCung, keHoachDiem1, keHoachDiem2, keHoachDiem3]);

  // Handle local form validation matching user requirements
  const runValidation = (): string[] => {
    const errors: string[] = [];
    if (!phongBoPhan) errors.push('Thiếu Phòng/Bộ phận: Vui lòng lựa chọn bộ phận đăng ký.');
    if (!team || team.trim() === '') errors.push('Thiếu Team: Vui lòng nhập hoặc lựa chọn nhóm dự án.');
    if (!sdtLienHe || sdtLienHe.trim() === '') errors.push('Thiếu SĐT: Hãy điền số điện thoại liên hệ của người sử dụng xe.');
    if (!mucDichCongTac) errors.push('Thiếu Mục đích công tác: Vui lòng nêu rõ mục đích chuyến đi hành chính.');
    
    if (!diemDi || diemDi.trim().length < 8) {
      errors.push('Điểm đi quá ngắn: Địa chỉ cần tối thiểu 8 ký tự cụ thể (số nhà, ngõ/ngách, tên đường, quận/tỉnh).');
    }
    if (!diemDen || diemDen.trim().length < 8) {
      errors.push('Điểm đến quá ngắn: Hãy nhập địa chỉ cụ thể của điểm ghé làm việc.');
    }

    if (!thoiGianXuatPhat) {
      errors.push('Thiếu thời gian xuất phát: Vui lòng định dạng giờ bắt đầu hành trình xe.');
    }
    if (!thoiGianKetThuc) {
      errors.push('Thiếu thời gian kết thúc: Hãy định dạng giờ về dự tính của chuyến đi.');
    }

    if (thoiGianXuatPhat && thoiGianKetThuc) {
      const departure = new Date(thoiGianXuatPhat).getTime();
      const arrival = new Date(thoiGianKetThuc).getTime();
      if (arrival <= departure) {
        errors.push('Thời gian kết thúc nhỏ hơn thời gian bắt đầu: Thời gian kết thúc bắt buộc sau thời gian xuất phát.');
      }
    }

    return errors;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    const errors = runValidation();
    if (errors.length > 0) {
      setValidationErrors(errors);
      // scroll validation panel into view if possible
      return;
    }

    setValidationErrors([]);
    
    // Generate new unique booking order
    const suffix = Math.floor(Math.random() * 9000 + 1000);
    const dateNow = new Date();
    const dateStr = dateNow.getFullYear() + String(dateNow.getMonth() + 1).padStart(2, '0') + String(dateNow.getDate()).padStart(2, '0');
    const orderId = `DPX-${dateStr}-${suffix}`;

    const newOrder: CarOrder = {
      id: orderId,
      ngayDieuXe: dateNow.toLocaleDateString('vi-VN'),
      phongBoPhan,
      team,
      nguoiDeNghi,
      sdtLienHe,
      mucDichCongTac,
      diemDi,
      diemDen,
      thoiGianXuatPhat,
      thoiGianKetThuc,
      trangThaiLenh: 'Mới',
      kmGoogle,
      kmDieuChinh: kmDieuChinh !== '' ? Number(kmDieuChinh) : undefined,
      kmCuoiCung: finalKm,
      thoiGianDuKien: thoiGianDuKien || 'Chưa rõ',
      cheDoUuTien: priorityLevel,
      diemUuTien: priorityScore,
      canhBaoRule,
      dieuKienDuyet,
      chienLuocDieuPhoi,
      soDonViHenGap,
      soNhanSuDiCung,
      keHoachDiem1,
      keHoachDiem2,
      keHoachDiem3,
      ghiChu
    };

    onSubmit(newOrder);
    
    // Reset Form fields
    setDiemDen('');
    setKmDieuChinh('');
    setKeHoachDiem1('');
    setKeHoachDiem2('');
    setKeHoachDiem3('');
    setGhiChu('');
    setSoDonViHenGap(0);
    setSoNhanSuDiCung(1);
    setHasAttemptedSubmit(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-6xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-[fadeIn_0.2s_ease-out]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 px-6 py-4 flex items-center justify-between text-white border-b border-blue-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/30 rounded-xl border border-blue-500/30">
              <Sparkles className="h-5 w-5 text-blue-200" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Nâng Cấp Lệnh Đặt Xe SLA mới</h2>
              <p className="text-xs text-blue-200">Các thông tin Xe, Biển Số, Lái Xe đã tách biệt chuyển sang bước Duyệt Admin</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-all"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form Body layout */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-50">
          
          {/* Main inputs section on Left (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            
            {/* Group 1: Requester Details */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md/5 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                <span className="w-1.5 h-3.5 rounded bg-blue-600" />
                Thông Tin Nhân Sự Đăng Ký
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Phòng / Bộ Phận *</label>
                  <select 
                    value={phongBoPhan}
                    onChange={(e) => setPhongBoPhan(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all font-medium"
                  >
                    {DEPARTMENTS.map((dept, idx) => (
                      <option key={idx} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Team / Nhóm Sử Dụng *</label>
                  <select 
                    value={team}
                    onChange={(e) => setTeam(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all font-medium"
                  >
                    {TEAMS.map((teamName, idx) => (
                      <option key={idx} value={teamName}>{teamName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Người Đặt Lệnh (Đề Nghị)</label>
                  <input 
                    type="text" 
                    value={nguoiDeNghi}
                    onChange={(e) => setNguoiDeNghi(e.target.value)}
                    placeholder="nguoi.denghi@vnpay.vn"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-sm text-slate-600 outline-none cursor-not-allowed font-medium"
                    readOnly
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Số Điện Thoại Liên Hệ *</label>
                  <input 
                    type="tel" 
                    value={sdtLienHe}
                    onChange={(e) => setSdtLienHe(e.target.value)}
                    placeholder="Nhập SĐT di động..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Mục Đích Công Tác *</label>
                <select 
                  value={mucDichCongTac}
                  onChange={(e) => setMucDichCongTac(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all font-medium"
                >
                  {PURPOSES.map((purpose, idx) => (
                    <option key={idx} value={purpose}>{purpose}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Group 2: Route, Distance and Auto-calculators */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md/5 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                <span className="w-1.5 h-3.5 rounded bg-blue-600" />
                Lộ Trình & Máy Tính KM Thông Minh
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Điểm Đi (Vị Trí Đón) *</label>
                  <input 
                    type="text" 
                    value={diemDi}
                    onChange={(e) => setDiemDi(e.target.value)}
                    placeholder="VD: 22 Láng Hạ, Đống Đa, Hà Nội..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Điểm Đến *</label>
                  <input 
                    type="text" 
                    value={diemDen}
                    onChange={(e) => setDiemDen(e.target.value)}
                    placeholder="VD: Chi nhánh VCB Hải Phòng..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all font-semibold border-amber-300 focus:border-blue-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Gõ Hải Phòng, Đồng Nai, Vũng Tàu, Bình Dương để định vị tỉnh xa</p>
                </div>
              </div>

              {/* Distances grid */}
              <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200/80 text-center">
                  <span className="block text-[10px] font-bold text-slate-500 uppercase">KM Google</span>
                  <span className="text-base font-extrabold text-indigo-600 mt-0.5 block">{kmGoogle > 0 ? `${kmGoogle} km` : '--'}</span>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-amber-200 text-center relative">
                  <span className="block text-[9px] font-bold text-slate-500 uppercase">KM Điều Chỉnh</span>
                  <input 
                    type="number"
                    value={kmDieuChinh}
                    onChange={(e) => setKmDieuChinh(e.target.value)}
                    placeholder="Nhập Km..."
                    className="w-full text-xs font-extrabold text-amber-700 text-center bg-transparent border-none outline-none mt-0.5 p-0"
                  />
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-2.5 rounded-lg border border-blue-200 text-center">
                  <span className="block text-[10px] font-bold text-blue-700 uppercase">KM Tính Rule</span>
                  <span className="text-base font-extrabold text-blue-800 mt-0.5 block">{finalKm > 0 ? `${finalKm} km` : '--'}</span>
                </div>
              </div>

              {/* Dynamic Route Simulator Draw */}
              <RouteSimulatorMap 
                origin={diemDi} 
                destination={diemDen} 
                distance={finalKm} 
                duration={thoiGianDuKien} 
              />
            </div>

            {/* Group 3: Schedule details & accompanying metrics */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md/5 space-y-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                <span className="w-1.5 h-3.5 rounded bg-blue-600" />
                Lịch Trình Chi Tiết
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Thời Gian Xuất Phát *</label>
                  <input 
                    type="datetime-local" 
                    value={thoiGianXuatPhat}
                    onChange={(e) => setThoiGianXuatPhat(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Thời Gian Kết Thúc *</label>
                  <input 
                    type="datetime-local" 
                    value={thoiGianKetThuc}
                    onChange={(e) => setThoiGianKetThuc(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Số Đơn Vị/Chi Nhánh Hẹn Gặp</label>
                  <input 
                    type="number" 
                    min={0}
                    value={soDonViHenGap}
                    onChange={(e) => setSoDonViHenGap(Math.max(0, parseInt(e.target.value) || 0))}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Số Nhân Sự Đi Cùng</label>
                  <input 
                    type="number" 
                    min={1}
                    value={soNhanSuDiCung}
                    onChange={(e) => setSoNhanSuDiCung(Math.max(1, parseInt(e.target.value) || 1))}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Points/Places Plans */}
              <div className="space-y-2 border-t border-slate-100 pt-3">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Kế Hoạch Điểm Làm Việc Thực Tế</label>
                
                <div className="space-y-2">
                  <div className="flex gap-2 items-center">
                    <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center text-xs font-extrabold shrink-0">1</span>
                    <input 
                      type="text" 
                      value={keHoachDiem1}
                      onChange={(e) => setKeHoachDiem1(e.target.value)}
                      placeholder="VD: Vietcombank Hải Phòng, Chi nhánh Đống Đa - Họp hỗ trợ đối tác 10:00"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="flex gap-2 items-center">
                    <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center text-xs font-extrabold shrink-0">2</span>
                    <input 
                      type="text" 
                      value={keHoachDiem2}
                      onChange={(e) => setKeHoachDiem2(e.target.value)}
                      placeholder="VD: Chi nhánh VCB phụ trợ số 2 (Tùy chọn)..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="flex gap-2 items-center">
                    <span className="w-6 h-6 rounded-full bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center text-xs font-extrabold shrink-0">3</span>
                    <input 
                      type="text" 
                      value={keHoachDiem3}
                      onChange={(e) => setKeHoachDiem3(e.target.value)}
                      placeholder="VD: Điểm làm việc bồi dưỡng thứ 3 (Tùy chọn)..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider">Ghi Chú Đội Lái Xe</label>
                <textarea 
                  rows={2}
                  value={ghiChu}
                  onChange={(e) => setGhiChu(e.target.value)}
                  placeholder="Lưu ý về đồ đạc mang theo, tuyến đường, tài liệu, hoặc thông số khác cho lái xe..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 transition-all"
                />
              </div>

            </div>

          </div>

          {/* Right Section: SLA Rules, Warnings & Live Score Analysis (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            
            {/* Score & Category Panel */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-6 rounded-2xl text-white shadow-xl space-y-4 relative overflow-hidden">
              <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-blue-500/10 blur-xl pointer-events-none" />
              
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs font-extrabold text-blue-300 uppercase tracking-widest">Live SLA Priority Score</span>
                <span className="px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-indigo-200 bg-indigo-500/30 rounded-full border border-indigo-500/20">RULE ENGINE V4</span>
              </div>

              <div className="flex items-center gap-5">
                <div className="relative flex items-center justify-center p-1 bg-white/5 rounded-2xl border border-white/10">
                  <div className="w-20 h-20 rounded-xl bg-slate-950/80 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-extrabold text-green-400 font-mono">{priorityScore}</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">ĐIỂM SỐ</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">PHÂN LOẠI ƯU TIÊN</span>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 text-sm font-black rounded-lg ${
                      priorityLevel === 'P1' ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' :
                      priorityLevel === 'P2' ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' :
                      priorityLevel === 'P3' ? 'bg-yellow-400 text-slate-900' : 'bg-blue-600 text-white'
                    }`}>
                      {priorityLevel}
                    </span>
                    <span className="text-xs text-slate-300 font-bold">
                      {priorityLevel === 'P1' && 'Cao (Tuyên tỉnh >100km)'}
                      {priorityLevel === 'P2' && 'Trung bình (>60km)'}
                      {priorityLevel === 'P3' && 'Thấp (Nội thành <10km)'}
                      {priorityLevel === 'P2-Lite' && 'Trung bình - Thấp (10-60km)'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 bg-white/5 p-4 rounded-xl border border-white/5 text-xs text-slate-300">
                <div>
                  <p className="text-[10px] uppercase font-bold text-blue-300">Điều kiện phê duyệt (SLA)</p>
                  <p className="font-semibold text-slate-200 mt-0.5 leading-relaxed">{dieuKienDuyet}</p>
                </div>
                <div className="border-t border-white/5 pt-2 mt-2">
                  <p className="text-[10px] uppercase font-bold text-indigo-300">Chiến dịch điều phối tối ưu</p>
                  <p className="font-medium text-slate-300 mt-0.5 leading-relaxed">{chienLuocDieuPhoi}</p>
                </div>
              </div>
            </div>

            {/* Warn Alerts for Priority Rules */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md/5 space-y-3">
              <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-amber-500" />
                Kiểm Tra Cảnh Báo Rule Đặt Bình Thường
              </h4>

              {warningsList.length === 0 ? (
                <div className="bg-green-50 text-green-700 border border-green-200 p-4 rounded-xl text-xs flex items-start gap-2.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5" />
                  <div>
                    <span className="font-bold">Đầy đủ điều kiện tối ưu tuyến xe!</span>
                    <p className="text-[11px] text-green-600 mt-0.5">Lộ trình được cấu tạo hợp thức, không vi phạm SLA đặt trước, số lượng điểm và phối hợp chi nhánh cân đối.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {warningsList.map((warning, idx) => (
                    <div key={idx} className="bg-amber-50/80 text-amber-800 border border-amber-200/60 px-3.5 py-2.5 rounded-xl text-xs font-semibold leading-relaxed flex items-start gap-2">
                      <span className="text-amber-500 mt-0.5">⚠️</span>
                      <span>{warning}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Realtime detailed Validation panels */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-md/5 space-y-3">
              <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Info className="h-4 w-4 text-blue-500" />
                Sổ Tay Kiểm Tra Tính Hợp Lệ
              </h4>

              {hasAttemptedSubmit && validationErrors.length > 0 ? (
                <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl space-y-2">
                  <span className="text-xs font-extrabold text-red-800 block uppercase">Không thể tạo lệnh vì {validationErrors.length} lỗi tính hợp lệ:</span>
                  <ul className="text-xs list-disc list-inside space-y-1 text-red-600 font-semibold leading-relaxed">
                    {validationErrors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="text-xs text-slate-500 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <p className="font-bold text-slate-700">Quy tắc tự động điền form:</p>
                  <ul className="list-disc list-inside space-y-1 mt-1 font-medium">
                    <li>Khoảng cách tính theo thuật toán Geocoder của VNPAY.</li>
                    <li>SLA 24 giờ bắt buộc cho chuyến đi xa &gt;60km (P1 / P2).</li>
                    <li>Địa chỉ đón và đến phải cụ thể gồm số nhà/đường phố.</li>
                  </ul>
                </div>
              )}
            </div>

            {/* Validation helper list & submit triggers */}
            <div className="pt-2">
              <button 
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-xl shadow-blue-600/20 active:translate-y-0.5 hover:shadow-blue-600/30 transition-all text-sm uppercase tracking-wider"
              >
                Gửi Đăng Ký Lệnh Mới (+ Lọc SLA)
              </button>
            </div>

          </div>

        </form>

      </div>
    </div>
  );
}
