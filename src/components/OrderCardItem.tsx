/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Calendar, MapPin, Gauge, ShieldAlert, BadgeInfo, CheckCircle, Ban, Hourglass, Trash2, Edit3, ArrowRight, FileSpreadsheet } from 'lucide-react';
import { CarOrder } from '../types';

interface OrderCardItemProps {
  key?: string | number;
  order: CarOrder;
  onAdminDispatch: (order: CarOrder) => void;
  onDriverUpdate: (order: CarOrder) => void;
  onCancelClick: (orderId: string) => void;
  onTransitionStatus: (orderId: string, nextStatus: 'Đang thực hiện' | 'Hoàn thành') => void;
}

export function OrderCardItem({ order, onAdminDispatch, onDriverUpdate, onCancelClick, onTransitionStatus }: OrderCardItemProps) {
  
  // Format DateTime representation nicely
  const formatDateTime = (isoStr: string): string => {
    try {
      if (!isoStr) return '';
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return isoStr;
      return d.toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoStr;
    }
  };

  // Download single order details as CSV
  const downloadSingleOrderCSV = () => {
    let csvContent = '\uFEFF'; // UTF-8 BOM indicator for Excel compliance
    csvContent += 'Mã lệnh,Ngày đi,Bộ phận,Mục đích,Điểm đi,Điểm đến,Thời gian xuất phát,Thời gian kết thúc,Tài xế,Trạng thái,Số KM dự kiến,Số KM thực tế,KM trước khi đi,KM sau khi đi,Phí cầu đường,Phí bãi đỗ,Tổng chi phí (VNĐ)\n';

    const cells = [
      order.id,
      order.ngayDieuXe,
      order.phongBoPhan,
      order.mucDichCongTac,
      order.diemDi,
      order.diemDen,
      order.thoiGianXuatPhat,
      order.thoiGianKetThuc,
      order.laiXe || 'Chưa gán',
      order.trangThaiLenh,
      order.kmCuoiCung || 0,
      order.soKmThucTe || 0,
      order.kmTruocKhiDi || 0,
      order.kmKhiKetThuc || 0,
      order.phiCauDuong || 0,
      order.phiGuiXe || 0,
      order.tongChiPhi || 0
    ].map(val => `"${String(val ?? '').replace(/"/g, '""')}"`);

    csvContent += cells.join(',') + '\n';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.setAttribute('download', `VNPAY_Detail_Report_${order.id}.csv`);
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  // Color mappings based on booking status constraints (Point 11, classification)
  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'Mới': return {
        bg: 'bg-yellow-50/70 border-yellow-200',
        badge: 'bg-yellow-100 text-yellow-800 border-yellow-300',
        bar: 'bg-yellow-500',
        icon: <Hourglass className="w-3.5 h-3.5 text-yellow-700 animate-[spin_5s_infinite]" />
      };
      case 'Đã duyệt': return {
        bg: 'bg-green-50/40 border-green-200',
        badge: 'bg-green-100 text-green-800 border-green-300',
        bar: 'bg-green-600',
        icon: <CheckCircle className="w-3.5 h-3.5 text-green-700" />
      };
      case 'Đang thực hiện': return {
        bg: 'bg-cyan-50/30 border-cyan-200',
        badge: 'bg-cyan-100 text-cyan-800 border-cyan-300',
        bar: 'bg-cyan-500',
        icon: <Gauge className="w-3.5 h-3.5 text-cyan-700 animate-pulse" />
      };
      case 'Hoàn thành': return {
        bg: 'bg-slate-50 border-slate-200',
        badge: 'bg-slate-100 text-slate-700 border-slate-300',
        bar: 'bg-slate-400',
        icon: <CheckCircle className="w-3.5 h-3.5 text-slate-600" />
      };
      case 'Từ chối': return {
        bg: 'bg-red-50/30 border-red-200',
        badge: 'bg-red-100 text-red-800 border-red-300',
        bar: 'bg-red-600',
        icon: <Ban className="w-3.5 h-3.5 text-red-700" />
      };
      case 'Huỷ': return {
        bg: 'bg-slate-50 border-slate-200 opacity-60',
        badge: 'bg-slate-200 text-slate-600 border-slate-300',
        bar: 'bg-slate-400',
        icon: <Ban className="w-3.5 h-3.5 text-slate-600" />
      };
      default: return {
        bg: 'bg-slate-50 border-slate-200',
        badge: 'bg-slate-100 text-slate-600 border-slate-200',
        bar: 'bg-slate-400',
        icon: <BadgeInfo className="w-3.5 h-3.5" />
      };
    }
  };

  const style = getStatusStyles(order.trangThaiLenh);

  return (
    <div className={`relative overflow-hidden border rounded-3xl p-5 ${style.bg} transition-all duration-200 hover:shadow-md hover:border-slate-300/80`}>
      {/* Decorative vertical color bar representing state */}
      <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${style.bar}`} />
      
      {/* Header section (ID, date and Status) */}
      <div className="flex items-start justify-between border-b border-slate-200/60 pb-3 mb-4">
        <div>
          <span className="text-xs font-mono font-extrabold tracking-wider text-slate-400 block uppercase">Mã lệnh điều xe</span>
          <h4 className="text-sm font-black text-blue-700 tracking-tight">{order.id}</h4>
          <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">Ngày nhập: {order.ngayDieuXe}</span>
        </div>

        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${style.badge}`}>
          {style.icon}
          <span>{order.trangThaiLenh}</span>
        </div>
      </div>

      {/* Main Grid: Info Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Col 1: Personnel registration info */}
        <div className="space-y-2">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">NHÂN SỰ ĐĂNG KÝ</span>
          <div className="text-xs space-y-1.5 text-slate-705 font-medium">
            <p className="font-semibold text-slate-900 leading-snug"><b>Bộ phận:</b> {order.phongBoPhan}</p>
            <p><b>Nhóm công tác:</b> {order.team}</p>
            <p><b>Người đặt:</b> <span className="font-mono text-slate-600">{order.nguoiDeNghi}</span></p>
            <p><b>Số điện thoại:</b> <span className="font-bold text-slate-800">{order.sdtLienHe}</span></p>
            <p className="bg-slate-100/80 p-2 rounded-xl text-slate-700 font-semibold leading-relaxed">
              <b>Mục đích:</b> {order.mucDichCongTac}
            </p>
          </div>
        </div>

        {/* Col 2: Routing Pathway and SLA Priority metric */}
        <div className="space-y-2.5">
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">LỘ TRÌNH DI CHUYỂN</span>
          
          <div className="text-xs space-y-2 text-slate-700 font-medium">
            <div className="flex items-start gap-1.5">
              <MapPin className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">ĐIỂM ĐON</span>
                <span className="font-semibold text-slate-900 block leading-tight">{order.diemDi}</span>
              </div>
            </div>

            <div className="flex items-start gap-1.5">
              <MapPin className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-400 block">ĐIỂM ĐẾN</span>
                <span className="font-bold text-slate-900 block leading-tight">{order.diemDen}</span>
              </div>
            </div>

            <div className="border-t border-slate-200/60 pt-2 grid grid-cols-2 gap-2 text-slate-600 font-medium text-[11px]">
              <div>
                <span>Giờ xuất phát:</span>
                <p className="font-bold text-slate-900 mt-0.5 font-mono bg-slate-100 p-1 rounded text-center">{formatDateTime(order.thoiGianXuatPhat)}</p>
              </div>
              <div>
                <span>Giờ kết thúc:</span>
                <p className="font-bold text-slate-900 mt-0.5 font-mono bg-slate-100 p-1 rounded text-center">{formatDateTime(order.thoiGianKetThuc)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Col 3: Allocated car / driver or Warnings */}
        <div className="space-y-2">
          {order.xeSuDung ? (
            <div className="space-y-2">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest block">PHƯƠNG TIỆN ĐÃ ĐIỀU PHỐI</span>
              
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl text-xs space-y-1.5 font-medium">
                <p className="font-bold text-slate-800">🚘 Xe: <span className="text-blue-700">{order.xeSuDung}</span></p>
                <p className="font-bold text-slate-800">📋 Biển kiểm soát: <span className="text-slate-900 font-mono font-black">{order.bienSo}</span></p>
                <p className="font-semibold text-slate-700">👨‍✈️ Lái xe: <span className="text-slate-900 font-bold">{order.laiXe}</span></p>
                <p className="text-[10px] text-slate-500 italic">Email tài xế: {order.emailLaiXe}</p>
              </div>
            </div>
          ) : (
            <div className="space-y-1 bg-blue-50/50 p-3.5 rounded-2xl border border-blue-100 text-center flex flex-col items-center justify-center min-h-[110px]">
              <span className="text-slate-400 font-semibold text-[10px] uppercase tracking-wider block">PHƯƠNG THỨC ĐIỀU XE</span>
              <p className="text-xs font-bold text-slate-800 mt-1">Chờ Admin Chỉ Định</p>
              <p className="text-[9px] text-slate-500 max-w-xs mt-0.5">Biển kiểm soát, dòng xe và lái xe phụ trách sẽ được phê duyệt bởi bộ phận hành chính.</p>
            </div>
          )}

          {/* Inline SLA priorities */}
          <div className="flex gap-2.5 pt-1 font-semibold">
            <div className="bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/60 grow text-center">
              <span className="text-[9px] font-bold text-slate-500 uppercase block">Phân hạng</span>
              <span className={`text-xs font-black rounded-md px-1.5 py-0.5 mt-0.5 inline-block ${
                order.cheDoUuTien === 'P1' ? 'bg-red-600 text-white' :
                order.cheDoUuTien === 'P2' ? 'bg-amber-500 text-white' :
                order.cheDoUuTien === 'P3' ? 'bg-yellow-405 text-slate-800' : 'bg-blue-600 text-white'
              }`}>
                {order.cheDoUuTien}
              </span>
            </div>

            <div className="bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/60 grow text-center">
              <span className="text-[9px] font-bold text-slate-500 uppercase block">Độ ưu tiên</span>
              <span className="text-xs font-black text-slate-900 mt-0.5 block">{order.diemUuTien}/100</span>
            </div>

            <div className="bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200/60 grow text-center">
              <span className="text-[9px] font-bold text-slate-500 uppercase block">Lộ trình</span>
              <span className="text-xs font-black text-slate-900 mt-0.5 block font-mono">{order.kmCuoiCung} KM</span>
            </div>
          </div>

        </div>

      </div>

      {/* Warnings rule box if violation is active */}
      {order.trangThaiLenh === 'Mới' && order.canhBaoRule && (
        <div className="mt-3 bg-amber-50 border border-amber-200 text-amber-900 px-3.5 py-2 rounded-2xl text-[11px] leading-relaxed flex items-start gap-2 font-medium">
          <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-amber-950 uppercase block text-[10px]">Lưu Ý Cảnh Báo SLA Vi Phạm:</span>
            <span>{order.canhBaoRule}</span>
          </div>
        </div>
      )}

      {/* Rejection / Cancellation feedback display */}
      {(order.trangThaiLenh === 'Từ chối' && order.lyDoTuChoi) && (
        <div className="mt-3 bg-red-50 border border-red-200 text-red-900 px-3.5 py-2.5 rounded-2xl text-xs font-medium">
          <span className="font-bold text-red-950 block text-[10px]">Lý do bị từ chối cấp xe:</span>
          <p className="mt-0.5 text-red-700 italic font-semibold">"{order.lyDoTuChoi}"</p>
        </div>
      )}

      {/* Cancellation info */}
      {(order.trangThaiLenh === 'Huỷ' && order.lyDoHuy) && (
        <div className="mt-3 bg-slate-100 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-2xl text-xs font-medium">
          <span className="font-bold text-slate-950 block text-[10px]">Lý do huỷ lệnh:</span>
          <p className="mt-0.5 text-slate-600 italic font-semibold">"{order.lyDoHuy}"</p>
        </div>
      )}

      {/* Accompanying sub-points meetings plan if present */}
      {(order.keHoachDiem1 || order.keHoachDiem2 || order.keHoachDiem3) && (
        <div className="mt-3.5 border-t border-slate-200/60 pt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-slate-500 bg-slate-50 p-2.5 rounded-2xl">
          <span className="text-[10px] uppercase font-bold block text-indigo-700 shrink-0 select-none">Mục Tiêu Làm Việc:</span>
          {order.keHoachDiem1 && <span className="truncate max-w-xs text-slate-700"><b>①</b> {order.keHoachDiem1}</span>}
          {order.keHoachDiem2 && <span className="truncate max-w-xs text-slate-700"><b>②</b> {order.keHoachDiem2}</span>}
          {order.keHoachDiem3 && <span className="truncate max-w-xs text-slate-700"><b>③</b> {order.keHoachDiem3}</span>}
        </div>
      )}

      {/* Driver closing stats block if complete */}
      {order.trangThaiLenh === 'Hoàn thành' && (
        <div className="mt-3.5 bg-slate-100/65 border border-slate-200 p-3 rounded-2xl text-xs grid grid-cols-2 sm:grid-cols-4 gap-2 font-semibold text-slate-700">
          <p>🏁 <b>KM hành trình:</b> <span className="font-bold text-slate-900">{order.soKmThucTe} KM ({order.kmTruocKhiDi} ➜ {order.kmKhiKetThuc})</span></p>
          <p>💰 <b>Phí cầu đường:</b> <span className="font-mono font-bold text-slate-900">{(order.phiCauDuong || 0).toLocaleString()}đ</span></p>
          <p>🅿️ <b>Phí bãi đỗ:</b> <span className="font-mono font-bold text-slate-900">{(order.phiGuiXe || 0).toLocaleString()}đ</span></p>
          <p>⛽ <b>Tổng chi phí:</b> <span className="font-mono font-bold text-emerald-800">{(order.tongChiPhi || 0).toLocaleString()}đ</span></p>
        </div>
      )}

      {/* Footer controls representing actions strictly permitted */}
      <div className="mt-4 border-t border-slate-200/60 pt-3.5 flex items-center justify-between gap-2.5 flex-wrap">
        <div>
          <button 
            type="button" 
            onClick={downloadSingleOrderCSV}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 hover:text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            title="Tải thông tin chi tiết lệnh di chuyển dưới dạng tệp CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            Tải CSV
          </button>
        </div>

        <div className="flex gap-2.5 flex-wrap">
          
          {/* Case 1: Lệnh "Mới" - Admin can approve/dispatch */}
          {order.trangThaiLenh === 'Mới' && (
            <>
              <button 
                type="button"
                onClick={() => onCancelClick(order.id)}
                className="px-3.5 py-1.5 rounded-xl border border-red-250 text-xs font-bold text-red-650 hover:bg-red-50 hover:text-red-700 transition-all uppercase tracking-wide cursor-pointer"
              >
                Hủy yêu cầu
              </button>
              <button 
                type="button"
                onClick={() => onAdminDispatch(order)}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-md hover:shadow-lg transition-all uppercase tracking-wide flex items-center gap-1 cursor-pointer"
              >
                Phân xe & Phê duyệt
              </button>
            </>
          )}

          {/* Case 2: Lệnh "Đã duyệt" - Admin can simulate starting trip */}
          {order.trangThaiLenh === 'Đã duyệt' && (
            <>
              <button 
                type="button"
                onClick={() => onCancelClick(order.id)}
                className="px-3.5 py-1.5 rounded-xl border border-red-200 text-xs font-bold text-red-600 hover:bg-red-50 transition-all uppercase tracking-wide cursor-pointer"
              >
                Hủy lịch điều xe
              </button>
              <button 
                type="button"
                onClick={() => onTransitionStatus(order.id, 'Đang thực hiện')}
                className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-extrabold shadow-md hover:shadow-lg transition-all uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                Lên đường (Bắt đầu)
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}

          {/* Case 3: Lệnh "Đang thực hiện" - driver can update trip km results */}
          {order.trangThaiLenh === 'Đang thực hiện' && (
            <>
              <button 
                type="button"
                onClick={() => onDriverUpdate(order)}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md hover:shadow-lg transition-all uppercase tracking-widest flex items-center gap-1 cursor-pointer"
              >
                Kết thúc & Khai báo chi phí
              </button>
            </>
          )}

          {/* Case 4: Complete - adjust billed invoice details */}
          {order.trangThaiLenh === 'Hoàn thành' && (
            <button 
              type="button"
              onClick={() => onDriverUpdate(order)}
              className="px-3 py-1 text-[11px] font-bold text-slate-500 hover:text-slate-800 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Điều chỉnh hóa đơn hành trình
            </button>
          )}

        </div>
      </div>
    </div>
  );
}
