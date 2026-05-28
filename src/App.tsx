/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Calendar as CalendarIcon, 
  Layers, 
  FileText, 
  BarChart, 
  HelpCircle, 
  Mail, 
  Users, 
  Lock, 
  Unlock, 
  Sparkles, 
  RotateCcw,
  Search,
  Check,
  Building2,
  ShieldAlert,
  Car
} from 'lucide-react';

import { CarOrder, EmailLog, CARS, DRIVERS } from './types';
import { getSavedOrders, saveOrders, getSavedEmails, addEmailLog, saveEmails } from './utils/storage';
import { CreateOrderModal } from './components/CreateOrderModal';
import { AdminDispatchModal } from './components/AdminDispatchModal';
import { DriverUpdateModal } from './components/DriverUpdateModal';
import { OrderCardItem } from './components/OrderCardItem';
import { CalendarTimelineView } from './components/CalendarTimelineView';
import { EmailSimulationBox } from './components/EmailSimulationBox';
import { CompanyReportsView } from './components/CompanyReportsView';

export default function App() {
  const [orders, setOrders] = useState<CarOrder[]>([]);
  const [emails, setEmails] = useState<EmailLog[]>([]);
  
  // Tab states are: 'calendar', 'orders', 'ggs', 'reports', 'guide', 'emails'
  const [activeTab, setActiveTab] = useState<'calendar' | 'orders' | 'ggs' | 'reports' | 'guide' | 'emails'>('calendar');
  
  // Role simulation: Admin vs Staff/Sales (for point 9, Only admin can approve)
  const [isAdminMode, setIsAdminMode] = useState<boolean>(true);

  // Modal open states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedAdminDispatchOrder, setSelectedAdminDispatchOrder] = useState<CarOrder | null>(null);
  const [selectedDriverUpdateOrder, setSelectedDriverUpdateOrder] = useState<CarOrder | null>(null);
  const [selectedCalendarOrder, setSelectedCalendarOrder] = useState<CarOrder | null>(null);

  // Interactive filters inside the 'Lệnh cần làm' view (Point 11, fixed dashboard)
  const [searchId, setSearchId] = useState('');
  const [selectedDriverFilter, setSelectedDriverFilter] = useState('');
  const [selectedDateFilter, setSelectedDateFilter] = useState('');
  const [sortBy, setSortBy] = useState<'priority' | 'creationDate' | 'startTime'>('priority');

  // Rejection and Cancellation prompt states
  const [cancelledOrderId, setCancelledOrderId] = useState<string | null>(null);
  const [cancelReasonText, setCancelReasonText] = useState('');

  // Loaded once on initialization
  useEffect(() => {
    setOrders(getSavedOrders());
    setEmails(getSavedEmails());
    
    // Default current user
    if (!localStorage.getItem('vnpay_user_email')) {
      localStorage.setItem('vnpay_user_email', 'nhung.pham611@gmail.com');
    }
  }, []);

  // Save changes hook
  const handleUpdateOrdersList = (newOrdersList: CarOrder[]) => {
    setOrders(newOrdersList);
    saveOrders(newOrdersList);
  };

  // Reset default database handler to let users try out various states easily
  const handleResetData = () => {
    if (window.confirm('Hệ thống sẽ dọn dẹp LocalStorage và tái lập danh sách điều phối mặc định của VNPAY. Bạn có đồng ý?')) {
      localStorage.removeItem('vnpay_dispatch_orders_v4');
      localStorage.removeItem('vnpay_dispatch_emails_v4');
      setOrders(getSavedOrders());
      setEmails(getSavedEmails());
      alert('Đã khôi phục trạng thái mô phỏng ban đầu!');
    }
  };

  // 1. CREATE BOOKING: Triggers CREATE Mail Log
  const handleCreateOrder = (newOrder: CarOrder) => {
    const updated = [newOrder, ...orders];
    handleUpdateOrdersList(updated);
    setIsCreateOpen(false);

    // Create the HTML mail log to Requester & Admin
    const emailBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; border: 1px solid #0076ff; border-radius: 16px; padding: 25px; max-width: 600px; margin: auto; background-color: #ffffff;">
        <h2 style="color: #0076ff; border-bottom: 2px solid #ebf4ff; padding-bottom: 10px; margin-top: 0;">🚙 Có lệnh đặt xe mới cần duyệt</h2>
        <div style="background-color: #f0f7ff; padding: 15px; border-radius: 12px; margin: 15px 0;">
          <p style="margin: 5px 0;">🆔 <b>Mã lệnh điều phối:</b> <span style="color: #0076ff; font-weight: bold;">${newOrder.id}</span></p>
          <p style="margin: 5px 0;">👤 <b>Người đề nghị:</b> ${newOrder.nguoiDeNghi}</p>
          <p style="margin: 5px 0;">🏢 <b>Phòng/Bộ phận:</b> ${newOrder.phongBoPhan} (${newOrder.team})</p>
          <p style="margin: 5px 0;">📞 <b>Liên hệ đính kèm:</b> ${newOrder.sdtLienHe}</p>
        </div>
        <div style="margin: 15px 0; font-size: 13px; line-height: 1.6; color: #334155;">
          <p style="margin: 5px 0;">📍 <b>Lộ trình đăng ký:</b> ${newOrder.diemDi} ➔ <b>${newOrder.diemDen}</b></p>
          <p style="margin: 5px 0;">⏱️ <b>Thời gian sử dụng:</b> ${new Date(newOrder.thoiGianXuatPhat).toLocaleString('vi-VN')} đến ${new Date(newOrder.thoiGianKetThuc).toLocaleString('vi-VN')}</p>
          <p style="margin: 5px 0;">📏 <b>Cự ly Google Maps:</b> ${newOrder.kmGoogle} km ${newOrder.kmDieuChinh ? `(Có điều chỉnh: ${newOrder.kmDieuChinh} km)` : ''}</p>
          <p style="margin: 5px 0;">⭐ <b>Độ ưu tiên:</b> <span style="font-weight:bold; color:#1e1b4b; background:#eef2ff; padding:2px 8px; border-radius:4px;">${newOrder.cheDoUuTien}</span> | <b>Điểm số:</b> ${newOrder.diemUuTien}/100</p>
          ${newOrder.canhBaoRule ? `<p style="margin: 10px 0 5px 0; color: #b45309; background:#fffbeb; padding:10px; border-radius:8px; border-left:4px solid #f59e0b;">⚠️ <b>Cảnh báo SLA:</b> ${newOrder.canhBaoRule}</p>` : ''}
        </div>
        <p style="font-size: 12px; color: #64748b; font-style: italic; border-top: 1px solid #f1f5f9; padding-top: 15px; margin-top: 20px;">
          * Hệ thống tự động gửi tới Admin Ban Hành Chính nhungpth1@vnpay.vn và người đăng ký khởi tạo.
        </p>
      </div>
    `;

    const addedMail = addEmailLog({
      sender: 'system@vnpay-dispatch.vn',
      recipients: `nhungpth1@vnpay.vn, ${newOrder.nguoiDeNghi}`,
      subject: `[VNPAY] Có lệnh điều xe mới - ${newOrder.id}`,
      body: emailBody,
      type: 'create'
    });

    setEmails(prev => [addedMail, ...prev]);
    alert(`✅ Đăng ký thành công mã lệnh: ${newOrder.id}\nQuãng đường: ${newOrder.kmCuoiCung} KM. Phân hạng: ${newOrder.cheDoUuTien}.`);
  };

  // 2. APPROVE / DISPATCH: Triggers APPROVE Mail Log to Driver
  const handleApproveOrder = (orderId: string, assignedCar: string, plate: string, driver: string, driverEmail: string) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          trangThaiLenh: 'Đã duyệt' as const,
          xeSuDung: assignedCar,
          bienSo: plate,
          laiXe: driver,
          emailLaiXe: driverEmail
        };
      }
      return o;
    });

    // Extract target details for custom emails
    const target = orders.find(o => o.id === orderId);
    if (!target) return;

    handleUpdateOrdersList(updated);
    setSelectedAdminDispatchOrder(null);

    const emailBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; border: 1px solid #16a34a; border-radius: 16px; padding: 25px; max-width: 600px; margin: auto; background-color: #ffffff;">
        <h2 style="color: #16a34a; border-bottom: 2px solid #f0fdf4; padding-bottom: 10px; margin-top: 0;">🚙 Lệnh Điều Xe Đã Được Phê Duyệt</h2>
        <p>Chào anh/chị lái xe <b>${driver}</b>,</p>
        <p>Hệ thống Điều phối xe VNPAY thông báo lịch di chuyển của bạn đã được Admin phân công phê duyệt:</p>
        
        <div style="background-color: #f0fdf4; padding: 15px; border-radius: 12px; margin: 15px 0; border-left: 5px solid #16a34a;">
          <p style="margin: 5px 0;">🆔 <b>Mã lệnh điều phối:</b> <span style="color: #16a34a; font-weight: bold;">${orderId}</span></p>
          <p style="margin: 5px 0;">🚘 <b>Dòng xe:</b> ${assignedCar}</p>
          <p style="margin: 5px 0;">📋 <b>Biển kiểm soát:</b> <span style="font-family: monospace; font-weight: bold;">${plate}</span></p>
          <p style="margin: 5px 0;">⏰ <b>Thời gian xuất hành:</b> ${new Date(target.thoiGianXuatPhat).toLocaleString('vi-VN')}</p>
        </div>

        <div style="margin: 15px 0; font-size: 13px; color: #334155; line-height: 1.6;">
          <p style="margin: 5px 0;">📍 <b>Lộ trình:</b> ${target.diemDi} ➔ <b>${target.diemDen}</b></p>
          <p style="margin: 5px 0;">📏 <b>Cự ly dự kiến:</b> ${target.kmCuoiCung} KM</p>
          <p style="margin: 5px 0;">👤 <b>Người sử dụng (Đại diện):</b> ${target.nguoiDeNghi} (SĐT: ${target.sdtLienHe})</p>
          ${target.ghiChu ? `<p style="margin: 10px 0 5px 0; font-style: italic; color: #64748b;">📝 <b>Ghi chú:</b> ${target.ghiChu}</p>` : ''}
        </div>

        <p style="font-size: 12px; color: #16a34a; font-weight: bold;">
          * Lái xe vui lòng giữ liên lạc và kiểm tra chỉ số KM trạm xăng trước khi lên đường.
        </p>
      </div>
    `;

    const addedMail = addEmailLog({
      sender: 'nhungpth1@vnpay.vn',
      recipients: driverEmail,
      cc: `${target.nguoiDeNghi}, nhungpth1@vnpay.vn`,
      subject: `[VNPAY] Lệnh điều xe đã duyệt - ${orderId}`,
      body: emailBody,
      type: 'approve'
    });

    setEmails(prev => [addedMail, ...prev]);
    alert(`✅ Đã phê duyệt cấp xe [${assignedCar}] cho lái xe [${driver}]. Email gán chuyến đi đã được chuyển tiếp.`);
  };

  // 3. REJECT: Triggers Threaded REJECT Mail Log
  const handleRejectOrder = (orderId: string, reason: string) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          trangThaiLenh: 'Từ chối' as const,
          lyDoTuChoi: reason
        };
      }
      return o;
    });

    const target = orders.find(o => o.id === orderId);
    if (!target) return;

    handleUpdateOrdersList(updated);
    setSelectedAdminDispatchOrder(null);

    const emailBody = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; border: 1px solid #dc2626; border-radius: 16px; padding: 25px; max-width: 600px; margin: auto; background-color: #ffffff;">
        <h2 style="color: #dc2626; border-bottom: 2px solid #fef2f2; padding-bottom: 10px; margin-top: 0;">❌ Yêu Cầu Cấp Xe Bị Từ Chối</h2>
        <p>Kính gửi anh/chị đề nghị,</p>
        <p>Yêu cầu cấp xe mã lệnh <b>${orderId}</b> di chuyển tuyến [${target.diemDen}] chưa được phê duyệt thành công bởi Đội xe Admin.</p>
        
        <div style="background-color: #fef2f2; padding: 15px; border-radius: 12px; margin: 15px 0; border-left: 5px solid #dc2626; color: #b91c1c;">
          <p style="margin: 5px 0;">🚫 <b>Lý do Từ Chối cấp xe:</b></p>
          <p style="margin: 5px 0; font-weight: bold; font-style: italic;">"${reason}"</p>
        </div>

        <div style="margin: 15px 0; font-size: 13px; color: #64748b; line-height: 1.5;">
          <p style="margin: 3px 0;">📍 <b>Lộ trình cũ:</b> ${target.diemDi} ➔ ${target.diemDen}</p>
          <p style="margin: 3px 0;">⏱️ <b>Thời gian yêu cầu:</b> ${new Date(target.thoiGianXuatPhat).toLocaleString('vi-VN')}</p>
        </div>
        <p style="font-size: 12px; color: #64748b;">Vui lòng phối hợp cập nhật lại lịch trình, gộp chuyến ban hoặc lựa chọn phương tiện ngoài (Grab/Taxi) để thanh toán theo hóa đơn nội bộ.</p>
      </div>
    `;

    // Threading simulation (replies on the original "[VNPAY] Có lệnh điều xe mới")
    const addedMail = addEmailLog({
      sender: 'nhungpth1@vnpay.vn',
      recipients: target.nguoiDeNghi,
      cc: 'nhungpth1@vnpay.vn',
      subject: `Re: [VNPAY] Có lệnh điều xe mới - ${orderId}`, // replies directly to previous thread
      body: emailBody,
      type: 'reject'
    });

    setEmails(prev => [addedMail, ...prev]);
    alert(`❌ Đã từ chối lệnh của ${target.nguoiDeNghi}. Mail chi tiết và lý do phác thảo đã được gửi.`);
  };

  // 4. CANCEL: Triggers Driver CANCEL mail
  const handleConfirmCancelOrder = () => {
    if (!cancelledOrderId) return;
    if (!cancelReasonText.trim()) {
      alert('Vui lòng nhập lý do hủy cụ thể.');
      return;
    }

    const updated = orders.map(o => {
      if (o.id === cancelledOrderId) {
        return {
          ...o,
          trangThaiLenh: 'Huỷ' as const,
          lyDoHuy: cancelReasonText
        };
      }
      return o;
    });

    const target = orders.find(o => o.id === cancelledOrderId);
    if (!target) return;

    handleUpdateOrdersList(updated);
    
    // Create Cancel mail
    const driverEmail = target.emailLaiXe;
    if (driverEmail && target.laiXe) {
      const emailBody = `
        <div style="font-family: 'Segoe UI', Arial, sans-serif; border: 1px solid #e11d48; border-radius: 16px; padding: 25px; max-width: 500px; margin: auto; background-color: #ffffff;">
          <h2 style="color: #e11d48; margin-top: 0; border-bottom: 2px solid #fff1f2; padding-bottom: 10px;">⚠️ THÔNG BÁO HỦY CHUYẾN ĐI</h2>
          <p>Chào anh/chị tài xế <b>${target.laiXe}</b>,</p>
          <p>Lịch trình phân phối xe của bạn cho mã lệnh <b>${cancelledOrderId}</b> đã bị <b>HỦY BỎ</b> từ phía khách hàng / ban quản trị:</p>
          
          <div style="background: #fff1f2; padding: 15px; border-radius: 12px; margin: 20px 0; border-left: 5px solid #e11d48; color: #be123c;">
            <p style="margin: 5px 0;">🆔 <b>Mã lệnh hủy:</b> ${cancelledOrderId}</p>
            <p style="margin: 5px 0;">📍 <b>Tuyến di chuyển:</b> Đã hủy tuyến [${target.diemDen}]</p>
            <p style="margin: 5px 0; font-weight: bold;">🚫 Lý do hủy: "${cancelReasonText}"</p>
          </div>
          <p style="font-size: 11px; color: #94a3b8; font-style: italic;">Anh/chị vui lòng cập nhật trạng thái tự do trên bảng điều phối và không thực hiện tuyến đi này.</p>
        </div>
      `;

      const addedMail = addEmailLog({
        sender: 'system@vnpay-dispatch.vn',
        recipients: driverEmail,
        cc: `${target.nguoiDeNghi}, nhungpth1@vnpay.vn`,
        subject: `[VNPAY] HỦY LỆNH ĐIỀU XE - ${cancelledOrderId}`,
        body: emailBody,
        type: 'cancel'
      });

      setEmails(prev => [addedMail, ...prev]);
    }

    setCancelledOrderId(null);
    setCancelReasonText('');
    alert(`🚫 Đã hủy hành trình điều xe của mã lệnh ${cancelledOrderId} thành công.`);
  };

  // Status transitions e.g. Approved -> Executing
  const handleTransitionStatus = (orderId: string, nextStatus: 'Đang thực hiện' | 'Hoàn thành') => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          trangThaiLenh: nextStatus
        };
      }
      return o;
    });

    handleUpdateOrdersList(updated);
    alert(`🚘 Lệnh ${orderId} đã chính thức được chuyển sang trạng thái "${nextStatus}".`);
  };

  // Driver closes journey and logs distance counters
  const handleDriverUpdateSave = (orderId: string, updatedFields: Partial<CarOrder>) => {
    const updated = orders.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          ...updatedFields
        };
      }
      return o;
    });

    handleUpdateOrdersList(updated);
    setSelectedDriverUpdateOrder(null);
    alert(`✅ Đã đóng hồ sơ hành trình cho lệnh ${orderId}. Các chi phí thực tế đã được đối soát ghi lại.`);
  };

  // Custom compiled email triggers
  const handleTriggerEmailReport = (recipients: string, subject: string, bodyText: string, count: number) => {
    const formattedBody = `
      <div style="font-family: Arial, sans-serif; font-size: 13px; color: #334155; max-width: 650px; margin: auto; padding: 20px; border: 1px solid #cbd5e1; border-radius: 12px;">
        <h3 style="color: #1e3a8a; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px;">📊 Báo cáo định kỳ Đặt xe VNPAY</h3>
        <p style="white-space: pre-wrap; line-height: 1.6;">${bodyText}</p>
        <div style="margin-top: 20px; padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 11px;">
          📎 Đính kèm tệp: <b>vnpay_car_dispatch_export_${new Date().toISOString().slice(0, 10)}.csv</b> (${count} dòng)
        </div>
      </div>
    `;

    const addedMail = addEmailLog({
      sender: 'reports@vnpay-dispatch.vn',
      recipients,
      subject,
      body: formattedBody,
      type: 'create'
    });

    setEmails(prev => [addedMail, ...prev]);
    alert(`🚀 Đã lập báo cáo và gửi thư thành công tới ${recipients}.`);
  };

  // Clear emails logic
  const handleClearEmails = () => {
    if (window.confirm('Xóa sạch nhật ký hộp thư để mô phỏng lại?')) {
      localStorage.removeItem('vnpay_dispatch_emails_v4');
      setEmails([]);
    }
  };

  // Filtration inside 'Lệnh thực hiện' listings (Dynamic search)
  const filterOrdersList = (): CarOrder[] => {
    const list = orders.filter(o => {
      // Only display waiting, approved or active trips
      if (!['Mới', 'Đã duyệt', 'Đang thực hiện'].includes(o.trangThaiLenh)) return false;

      const matchId = !searchId || o.id.toLowerCase().includes(searchId.toLowerCase());
      const matchDriverText = !selectedDriverFilter || (o.laiXe && o.laiXe === selectedDriverFilter);
      const matchDate = !selectedDateFilter || o.ngayDieuXe.includes(selectedDateFilter.split('-').reverse().join('/'));

      return matchId && matchDriverText && matchDate;
    });

    // Add sorting logic based on selected sortBy filter option
    return [...list].sort((a, b) => {
      if (sortBy === 'priority') {
        // 'Priority (High to Low)' - diemUuTien descending
        return b.diemUuTien - a.diemUuTien;
      }
      if (sortBy === 'creationDate') {
        // 'Creation Date' - Parse DPX-YYYYMMDD-XXXX and sort descending (Newest first)
        const dateA = a.id.match(/DPX-(\d{8})/)?.[1] || '';
        const dateB = b.id.match(/DPX-(\d{8})/)?.[1] || '';
        if (dateA !== dateB) {
          return dateB.localeCompare(dateA);
        }
        // If same date, sort by ID to preserve creation sequence
        return b.id.localeCompare(a.id);
      }
      if (sortBy === 'startTime') {
        // 'Scheduled Start Time' - Chronological ascending
        const timeA = a.thoiGianXuatPhat ? new Date(a.thoiGianXuatPhat).getTime() : 0;
        const timeB = b.thoiGianXuatPhat ? new Date(b.thoiGianXuatPhat).getTime() : 0;
        return timeA - timeB;
      }
      return 0;
    });
  };

  const filteredActiveOrders = filterOrdersList();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      
      {/* Dynamic Navigation Header */}
      <nav className="bg-slate-900 text-white shadow-xl px-4 md:px-8 py-3 flex items-center justify-between sticky top-0 z-40 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="bg-blue-600 p-2 rounded-xl border border-blue-500 shadow-md">
            <Car className="h-5 w-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm md:text-base font-black tracking-tight flex items-center gap-1">
              VNPAY_ĐIỀU PHỐI XE 
              <span className="text-[10px] bg-blue-500 px-1.5 py-0.2 rounded font-extrabold uppercase">SLA V4</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">Hệ thống phân phối xe, gộp lộ trình & đối soát nhiên liệu tự động</p>
          </div>
        </div>

        {/* Permission Switch + Config Controls */}
        <div className="flex items-center gap-3">
          
          {/* Reset button */}
          <button 
            type="button"
            onClick={handleResetData}
            title="Khôi phục dữ liệu ban đầu"
            className="p-1.5 rounded-lg border border-slate-700 text-slate-450 hover:bg-slate-800 hover:text-white transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Core Toggle Permission Role */}
          <div className="bg-slate-800 p-1.5 rounded-xl border border-slate-750 flex items-center gap-1 shadow-inner">
            <button 
              type="button"
              onClick={() => setIsAdminMode(false)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1 transition-all ${
                !isAdminMode 
                  ? 'bg-blue-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-3 h-3" />
              Staff
            </button>
            <button 
              type="button"
              onClick={() => setIsAdminMode(true)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1 transition-all ${
                isAdminMode 
                  ? 'bg-indigo-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Lock className="w-3 h-3" />
              Admin
            </button>
          </div>

          <button 
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1 transition-all shadow-md active:translate-y-0.5"
          >
            <Plus className="w-4 h-4 text-white" />
            <span className="hidden sm:inline">Đặt xe mới</span>
          </button>
        </div>
      </nav>

      {/* Main Tab Controls (Point 11: Calendar at the top!) */}
      <header className="bg-white border-b border-slate-200 sticky top-[52px] z-30 shadow-sm overflow-x-auto whitespace-nowrap">
        <div className="max-w-7xl mx-auto px-4 flex gap-1.5 text-center justify-start md:justify-center">
          
          <button 
            type="button"
            onClick={() => setActiveTab('calendar')}
            className={`py-3.5 px-5 font-bold text-xs flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'calendar' 
                ? 'border-b-blue-600 text-blue-600 font-extrabold' 
                : 'border-b-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <CalendarIcon className="w-4 h-4 text-slate-500 font-medium" />
            🗓️ Thỏa Thuận Calendar Lịch Xe
          </button>

          <button 
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`py-3.5 px-5 font-bold text-xs flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'orders' 
                ? 'border-b-blue-600 text-blue-600 font-extrabold' 
                : 'border-b-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4" />
            📌 Lệnh cần thực hiện
            {orders.filter(o => o.trangThaiLenh === 'Mới').length > 0 && (
              <span className="bg-red-500 text-white text-[9px] font-bold h-4 w-4 rounded-full flex items-center justify-center animate-bounce">
                {orders.filter(o => o.trangThaiLenh === 'Mới').length}
              </span>
            )}
          </button>

          <button 
            type="button"
            onClick={() => setActiveTab('ggs')}
            className={`py-3.5 px-5 font-bold text-xs flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'ggs' 
                ? 'border-b-blue-600 text-blue-600 font-extrabold' 
                : 'border-b-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            📂 Cơ sở dữ liệu GGS
          </button>

          <button 
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`py-3.5 px-5 font-bold text-xs flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'reports' 
                ? 'border-b-blue-600 text-blue-600 font-extrabold' 
                : 'border-b-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <BarChart className="w-4 h-4" />
            📊 Đối soát & Truy xuất Báo cáo
          </button>

          <button 
            type="button"
            onClick={() => setActiveTab('emails')}
            className={`py-3.5 px-5 font-bold text-xs flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'emails' 
                ? 'border-b-blue-600 text-blue-600 font-extrabold' 
                : 'border-b-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Mail className="w-4 h-4" />
            ✉️ Email Logs
            {emails.length > 0 && (
              <span className="bg-indigo-300 text-indigo-900 text-[10px] font-extrabold px-1.5 rounded-full">
                {emails.length}
              </span>
            )}
          </button>

          <button 
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`py-3.5 px-5 font-bold text-xs flex items-center gap-1.5 border-b-2 transition-all ${
              activeTab === 'guide' 
                ? 'border-b-blue-600 text-blue-600 font-extrabold' 
                : 'border-b-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            🧩 Bản Hướng dẫn SLA
          </button>

        </div>
      </header>

      {/* App Body Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 pb-20">
        
        {/* Banner notifying active permission role state */}
        <div className={`mb-5 p-3 rounded-2xl border text-xs flex items-center justify-between ${
          isAdminMode 
            ? 'bg-indigo-50 border-indigo-200 text-indigo-900' 
            : 'bg-blue-50 border-blue-200 text-blue-900'
        }`}>
          <div className="flex items-center gap-2">
            <span className="text-base">👤</span>
            <p className="font-semibold">
              Đang mô phỏng giao diện với quyền: <b className="uppercase">{isAdminMode ? 'Quản Trị Viên (Admin)' : 'Nhân Viên Đặt Xe (Staff)'}</b>
              <span className="hidden md:inline text-slate-500 font-medium"> — {isAdminMode ? 'Cho phép phê duyệt, từ chối, gán biển số và kiểm tra trùng lặp lịch di chuyển.' : 'Chỉ được khởi tạo yêu cầu đặt xe, xem Calendar chung.'}</span>
            </p>
          </div>
          <button 
            type="button"
            onClick={() => setIsAdminMode(!isAdminMode)}
            className="text-[10px] bg-white border px-2.5 py-1 rounded bg-slate-50 hover:bg-slate-100 transition-all font-black uppercase font-mono shadow-sm"
          >
            Đổi vai trò ⇄
          </button>
        </div>

        {/* 1. CALENDAR DASHBOARD TAB */}
        {activeTab === 'calendar' && (
          <div className="animate-[fadeIn_0.2s_ease-out]">
            <CalendarTimelineView 
              orders={orders} 
              onSelectOrder={(order) => {
                setSelectedCalendarOrder(order);
              }}
            />
          </div>
        )}

        {/* 2. ORDERS LIST TAB */}
        {activeTab === 'orders' && (
          <div className="space-y-4 animate-[fadeIn_0.2s_ease-out]">
            
            {/* Interactive Filters & Dashboard Totals Box (Point 11: Fixed visual cards header) */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-center">
                
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 sm:col-span-2 lg:col-span-1">
                  <span className="block text-[10px] font-bold text-slate-500 uppercase">YÊU CẦU ĐANG XỬ LÝ</span>
                  <p className="text-xl font-mono font-black text-slate-900 mt-1">
                    {filteredActiveOrders.length} Lệnh
                  </p>
                  <span className="text-[10px] text-slate-400 font-medium">Khớp theo tiêu chí hiện tại</span>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Tìm kiếm mã lệnh</label>
                  <input 
                    type="text" 
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    placeholder="Nhập DPX-..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold outline-none focus:border-blue-550 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Sắp xếp theo</label>
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="priority">Độ ưu tiên (Cao đến Thấp)</option>
                    <option value="creationDate">Ngày khởi tạo (Mới nhất)</option>
                    <option value="startTime">Thời gian đi (Sắp xếp theo lịch)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Họ tên tài xế</label>
                  <select 
                    value={selectedDriverFilter}
                    onChange={(e) => setSelectedDriverFilter(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold outline-none focus:border-blue-500 bg-white"
                  >
                    <option value="">-- Tất cả Lái xe --</option>
                    {DRIVERS.map((d, idx) => (
                      <option key={idx} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">Lọc Ngày đi</label>
                  <input 
                    type="date"
                    value={selectedDateFilter}
                    onChange={(e) => setSelectedDateFilter(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold outline-none focus:border-blue-500"
                  />
                </div>

              </div>
            </div>

            {/* List items card display */}
            <div className="space-y-4">
              {filteredActiveOrders.length === 0 ? (
                <div className="py-16 bg-white text-center rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center justify-center">
                  <span className="text-3xl">📭</span>
                  <p className="text-xs text-slate-500 font-bold mt-2">Không tìm thấy yêu cầu di chuyển nào đang hoạt động</p>
                  <p className="text-[10px] text-slate-400 max-w-sm mt-0.5">Đặt xe mới hoặc thay đổi bộ lọc tìm kiếm di chuyển ở trên.</p>
                </div>
              ) : (
                filteredActiveOrders.map(order => (
                  <OrderCardItem 
                    key={order.id}
                    order={order}
                    onAdminDispatch={(item) => {
                      if (!isAdminMode) {
                        alert('⚠️ Chỉ tài khoản có Quyền Quản Trị Viên (Admin) được truy cập và chỉ định xe điều phối.');
                        return;
                      }
                      setSelectedAdminDispatchOrder(item);
                    }}
                    onDriverUpdate={(item) => setSelectedDriverUpdateOrder(item)}
                    onCancelClick={(id) => {
                      if (!isAdminMode) {
                        alert('⚠️ Bạn cần chuyển quyền Admin dọn dẹp lịch xe ở góc trên để huỷ chuyến đi.');
                        return;
                      }
                      setCancelledOrderId(id);
                    }}
                    onTransitionStatus={handleTransitionStatus}
                  />
                ))
              )}
            </div>

          </div>
        )}

        {/* 3. GOOGLE SHEETS CLONE TAB */}
        {activeTab === 'ggs' && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden animate-[fadeIn_0.2s_ease-out]">
            <div className="bg-emerald-700 text-white p-5 flex items-center justify-between border-b border-emerald-800">
              <div className="flex items-center gap-2">
                <span className="text-lg">📂</span>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Cơ sở dữ liệu Google Sheets đồng bộ</h3>
                  <p className="text-[10px] text-emerald-100">Bảng ghi chép đầy đủ các cột thuộc tính DIEU_PHOI_XE</p>
                </div>
              </div>
              <span className="text-xs bg-emerald-800 border border-emerald-600 px-3 py-1 rounded-full font-bold">
                Sheet: DIEU_PHOI_XE
              </span>
            </div>

            <div className="overflow-x-auto p-4 max-h-[500px]">
              <table className="w-full text-left text-xs font-medium divide-y divide-slate-100 border min-w-[1500px]">
                <thead className="bg-slate-50 text-slate-500 font-bold">
                  <tr>
                    <th className="p-3 sticky left-0 bg-slate-50 border-r">Mã lệnh</th>
                    <th className="p-3">Ngày</th>
                    <th className="p-3">Phòng/Bộ phận</th>
                    <th className="p-3">Team</th>
                    <th className="p-3">Người đề nghị</th>
                    <th className="p-3 text-center">Google KM</th>
                    <th className="p-3 text-center">KM Sửa</th>
                    <th className="p-3 text-center">KM cuối</th>
                    <th className="p-3">Phân loại</th>
                    <th className="p-3 text-center">Điểm số</th>
                    <th className="p-3">Điểm làm việc 1</th>
                    <th className="p-3">Điểm làm việc 2</th>
                    <th className="p-3">Điểm làm việc 3</th>
                    <th className="p-3 text-center">Chi nhánh hẹn</th>
                    <th className="p-3 text-center">Nhân sự đi cùng</th>
                    <th className="p-3">Lái xe</th>
                    <th className="p-3">Trạng thái</th>
                    <th className="p-3 text-right">Chi phí (đ)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {orders.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-semibold text-blue-700 sticky left-0 bg-white border-r shadow-sm">{row.id}</td>
                      <td className="p-3 truncate max-w-[80px]">{row.ngayDieuXe}</td>
                      <td className="p-3 truncate max-w-[140px]" title={row.phongBoPhan}>{row.phongBoPhan}</td>
                      <td className="p-3 truncate max-w-[130px]">{row.team}</td>
                      <td className="p-3 truncate max-w-[140px]" title={row.nguoiDeNghi}>{row.nguoiDeNghi}</td>
                      <td className="p-3 text-center font-mono">{row.kmGoogle}</td>
                      <td className="p-3 text-center font-mono text-amber-700 font-bold">{row.kmDieuChinh || '--'}</td>
                      <td className="p-2.5 text-center font-mono font-bold text-blue-800 bg-blue-50/40">{row.kmCuoiCung}</td>
                      <td className="p-3">
                        <span className="p-1 px-2 rounded bg-slate-100 font-bold font-mono text-[10px]">
                          {row.cheDoUuTien}
                        </span>
                      </td>
                      <td className="p-3 text-center font-bold text-slate-900">{row.diemUuTien}</td>
                      <td className="p-3 truncate max-w-[140px]" title={row.keHoachDiem1}>{row.keHoachDiem1 || '--'}</td>
                      <td className="p-3 truncate max-w-[140px]" title={row.keHoachDiem2}>{row.keHoachDiem2 || '--'}</td>
                      <td className="p-3 truncate max-w-[140px]" title={row.keHoachDiem3}>{row.keHoachDiem3 || '--'}</td>
                      <td className="p-3 text-center font-mono">{row.soDonViHenGap}</td>
                      <td className="p-3 text-center font-mono">{row.soNhanSuDiCung}</td>
                      <td className="p-3 font-bold">{row.laiXe || '--'}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                          row.trangThaiLenh === 'Hoàn thành' ? 'bg-slate-100 text-slate-650' :
                          row.trangThaiLenh === 'Đã duyệt' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {row.trangThaiLenh}
                        </span>
                      </td>
                      <td className="p-3 text-right font-black text-slate-900">{row.tongChiPhi ? row.tongChiPhi.toLocaleString() : '--'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. REPORTS TAB */}
        {activeTab === 'reports' && (
          <div className="animate-[fadeIn_0.2s_ease-out]">
            <CompanyReportsView 
              orders={orders} 
              onTriggerEmailReport={handleTriggerEmailReport}
            />
          </div>
        )}

        {/* 5. EMAIL LOGS TAB */}
        {activeTab === 'emails' && (
          <div className="animate-[fadeIn_0.2s_ease-out]">
            <EmailSimulationBox 
              emails={emails} 
              onClearLogs={handleClearEmails} 
            />
          </div>
        )}

        {/* 6. USE GUIDE REFERENCE TAB (Vietnam priority rules point 3) */}
        {activeTab === 'guide' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6 animate-[fadeIn_0.2s_ease-out]">
            
            <div className="border-b border-slate-150 pb-4">
              <h2 className="text-base font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                📂 Sổ Tay Cấu Trúc Quy Trình Đặt Xe & SLA Ưu Tiên VNPAY
              </h2>
              <p className="text-xs text-slate-500 mt-1">Căn cứ ban hành điều hoạt động, sắp đặt và đối chiếu các chuyến đi xa bằng phương tiện công tác</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div className="border border-red-200 bg-red-50/10 p-5 rounded-2xl space-y-2.5">
                <span className="px-2.5 py-1 rounded-full bg-red-150 text-red-805 font-mono text-xs font-black">
                  P1 — Tuyến Tỉnh Xa (&gt;100km)
                </span>
                <p className="text-xs font-bold text-slate-805">Điều kiện bắt buộc:</p>
                <p className="text-xs text-slate-655 leading-relaxed">Phải thỏa mãn ít nhất <b>2 điểm làm việc</b> hoặc <b>2 đơn vị/chi nhánh ngân hàng hẹn gặp</b> thực tế để nâng cao hiệu suất.</p>
                <p className="text-xs font-bold text-red-800">Yêu cầu SLA: Đặt trước tối thiểu 24 giờ hành chánh.</p>
              </div>

              <div className="border border-amber-200 bg-amber-50/10 p-5 rounded-2xl space-y-2.5">
                <span className="px-2.5 py-1 rounded-full bg-amber-150 text-amber-805 font-mono text-xs font-black">
                  P2 — Tuyến Trung Bình (&gt;60km)
                </span>
                <p className="text-xs font-bold text-slate-805">Quy ước tối ưu:</p>
                <p className="text-xs text-slate-655 leading-relaxed">Nên gộp lịch công tác, di chuyển nhiều phòng ban phối hợp trong cùng một ngày chạy để tiết kiệm chi phí bãi và xăng.</p>
                <p className="text-xs font-bold text-amber-800">Khuyến nghị: Đăng ký trước ít nhất 24 giờ.</p>
              </div>

              <div className="border border-yellow-200 bg-yellow-50/5 p-5 rounded-2xl space-y-2.5">
                <span className="px-2.5 py-1 rounded-full bg-yellow-150 text-yellow-805 font-mono text-xs font-black">
                  P3 — Tuyến Ngắn Nội Thành (&lt;10km)
                </span>
                <p className="text-xs font-bold text-slate-805">Quy ước điều tiết:</p>
                <p className="text-xs text-slate-655 leading-relaxed">Không giữ lịch xe quá sớm gây bận đội xe. Chỉ phê duyệt nếu lịch xe đang rảnh hoàn toàn hoặc trường hợp khẩn thiết.</p>
                <p className="text-xs font-bold text-yellow-800">Giải pháp khuyên dùng: Grab/Taxi hoặc xe cá nhân rồi hoàn chi phí.</p>
              </div>

            </div>

            {/* SLA Timing rule warning helper */}
            <div className="bg-indigo-50/70 p-4 rounded-2xl border border-indigo-150 text-xs text-slate-705 leading-relaxed">
              <span className="font-extrabold text-indigo-950 block mb-1">💡 Hướng dẫn Kiểm tra Trùng lịch tài xế & xe trước khi đi:</span>
              <p>Mỗi khi Admin phê duyệt chỉ định xe, hệ thống AI Engine tự động quét và kiểm định sự trùng lặp (Thời gian di chuyển giao cắt giữa các lệnh). Nếu phát hiện, cảnh báo sẽ hiển thị trực tiếp đỏ trên màn hình. Admin vẫn có quyền ghi đè nếu tài xế xác nhận tăng ca hoặc gộp đoàn.</p>
            </div>

          </div>
        )}

      </main>

      {/* FOOTER SECTION */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-450 py-5 text-center text-xs space-y-2">
        <p className="font-semibold text-slate-205">VNPAY Car Dispatching System — Powered by React 19 & Tailwind CSS</p>
        <p className="text-[10px] text-slate-500">Bản quyền phần mềm thuộc quản lý của Ban Hành Chính VNPAY. Bảo lưu mọi quyền.</p>
      </footer>

      {/* ALL OVERLAY DIALOGS & ACCORDIAL MODES */}
      
      {/* 1. Modal Create Order Form */}
      <CreateOrderModal 
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateOrder}
      />

      {/* 2. Modal Admin Dispatch Board */}
      <AdminDispatchModal 
        isOpen={selectedAdminDispatchOrder !== null}
        order={selectedAdminDispatchOrder}
        allOrders={orders}
        onClose={() => setSelectedAdminDispatchOrder(null)}
        onApprove={handleApproveOrder}
        onReject={handleRejectOrder}
      />

      {/* 3. Modal Driver Odometer Update Board */}
      <DriverUpdateModal 
        isOpen={selectedDriverUpdateOrder !== null}
        order={selectedDriverUpdateOrder}
        onClose={() => setSelectedDriverUpdateOrder(null)}
        onSubmit={handleDriverUpdateSave}
      />

      {/* 4. Cancellations confirm overlay drawer */}
      {cancelledOrderId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-6 space-y-4 text-slate-805 animate-[scaleUp_0.15s_ease-out]">
            <h3 className="text-base font-black text-red-600 uppercase tracking-tight">🚫 Xác nhận hủy lịch xe</h3>
            <p className="text-xs text-slate-500 leading-relaxed">Hành vi hủy chuyến cần ghi chú nguyên nhân để báo cáo tài xế. Mã lệnh di chuyển: <b>{cancelledOrderId}</b></p>
            
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1">Lý do hủy lịch chuyến *</label>
              <textarea 
                rows={3}
                value={cancelReasonText}
                onChange={(e) => setCancelReasonText(e.target.value)}
                placeholder="Nhập lý do cụ thể (Ví dụ: hoãn lịch làm việc đối tác, thay đổi địa điểm di chuyển...)"
                className="w-full rounded-xl border border-slate-200 p-2 text-xs outline-none focus:border-red-550 focus:ring-1 focus:ring-red-550"
              />
            </div>

            <div className="flex gap-2 text-xs font-bold">
              <button 
                type="button" 
                onClick={() => {
                  setCancelledOrderId(null);
                  setCancelReasonText('');
                }}
                className="flex-1 py-2 text-center rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Quay lại
              </button>
              <button 
                type="button" 
                onClick={handleConfirmCancelOrder}
                className="flex-1 py-2 text-center rounded-lg bg-red-600 hover:bg-red-700 text-white font-extrabold uppercase"
              >
                Hủy chuyến đi
              </button>
            </div>
          </div>
        </div>
      )}
      {/* 5. Calendar click detail view dialog */}
      {selectedCalendarOrder && (() => {
        const currentOrder = orders.find(o => o.id === selectedCalendarOrder.id) || selectedCalendarOrder;
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-[fadeIn_0.15s_ease-out]">
            <div className="bg-slate-50 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col p-6 space-y-4 text-slate-805 animate-[scaleUp_0.15s_ease-out]">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">📅</span>
                  <div>
                    <h3 className="tracking-tight text-xs font-black uppercase text-slate-800">Chi Tiết Lệnh Điều Xe</h3>
                    <p className="text-[10px] text-slate-500 font-medium font-mono">Mã lệnh: {currentOrder.id}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCalendarOrder(null)}
                  className="text-slate-400 hover:text-slate-700 bg-white hover:bg-slate-100 p-2 rounded-full border border-slate-200 transition-all font-bold cursor-pointer text-xs"
                >
                  ✕
                </button>
              </div>

              {/* Dynamic Content */}
              <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-inner">
                <OrderCardItem
                  order={currentOrder}
                  onAdminDispatch={(item) => {
                    if (!isAdminMode) {
                      alert('⚠️ Chỉ tài khoản có Quyền Quản Trị Viên (Admin) được truy cập và chỉ định xe điều phối.');
                      return;
                    }
                    setSelectedAdminDispatchOrder(item);
                    setSelectedCalendarOrder(null);
                  }}
                  onDriverUpdate={(item) => {
                    setSelectedDriverUpdateOrder(item);
                    setSelectedCalendarOrder(null);
                  }}
                  onCancelClick={(id) => {
                    if (!isAdminMode) {
                      alert('⚠️ Bạn cần chuyển quyền Admin dọn dẹp lịch xe ở góc trên để huỷ chuyến đi.');
                      return;
                    }
                    setCancelledOrderId(id);
                    setSelectedCalendarOrder(null);
                  }}
                  onTransitionStatus={handleTransitionStatus}
                />
              </div>

              {/* Footer status simulation guidance */}
              <div className="text-center text-[10px] text-slate-400 font-medium italic">
                * Bạn có thể đổi trạng thái hành trình hoặc tải báo cáo CSV của Lệnh ngay tại bảng điều khiển này.
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
