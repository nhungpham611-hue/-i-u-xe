/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Mail, FileSpreadsheet, BarChart2, ShieldCheck, Building, HelpCircle, X } from 'lucide-react';
import { CarOrder, DEPARTMENTS, CARS } from '../types';

interface CompanyReportsViewProps {
  orders: CarOrder[];
  onTriggerEmailReport: (recipients: string, subject: string, bodyText: string, attachmentCount: number) => void;
}

export function CompanyReportsView({ orders, onTriggerEmailReport }: CompanyReportsViewProps) {
  // Config state
  const [dateFrom, setDateFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().slice(0, 10);
  });
  const [dateTo, setDateTo] = useState(() => {
    return new Date().toISOString().slice(0, 10);
  });
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterCar, setFilterCar] = useState('');

  // Email simulation states
  const [isMailBoxOpen, setIsMailBoxOpen] = useState(false);
  const [mailTo, setMailTo] = useState('nhung.pham611@gmail.com');
  const [mailSubject, setMailSubject] = useState('Báo cáo tổng hợp vận hành đội xe VNPAY');
  const [mailBody, setMailBody] = useState('');

  // Get date helper
  const getOrderDateISO = (item: CarOrder): string => {
    try {
      if (!item.thoiGianXuatPhat) return '';
      return new Date(item.thoiGianXuatPhat).toISOString().slice(0, 10);
    } catch {
      return '';
    }
  };

  // Perform filtration query
  const runFilterQuery = (): CarOrder[] => {
    return orders.filter(item => {
      const dateISO = getOrderDateISO(item);
      
      const inDateRange = (!dateFrom || dateISO >= dateFrom) && (!dateTo || dateISO <= dateTo);
      const matchStatus = !filterStatus || item.trangThaiLenh === filterStatus;
      const matchDept = !filterDept || item.phongBoPhan === filterDept;
      const matchCar = !filterCar || item.xeSuDung === filterCar;

      return inDateRange && matchStatus && matchDept && matchCar;
    });
  };

  const results = runFilterQuery();

  // Aggregate stats group by Department
  const aggregateStatsByDept = () => {
    const map: Record<string, { count: number; totalKm: number; totalCost: number }> = {};
    
    // Seed all departments for clean visual representation
    DEPARTMENTS.forEach(dept => {
      map[dept] = { count: 0, totalKm: 0, totalCost: 0 };
    });

    results.forEach(item => {
      const deptName = item.phongBoPhan || 'Khác';
      if (!map[deptName]) {
        map[deptName] = { count: 0, totalKm: 0, totalCost: 0 };
      }
      map[deptName].count++;
      map[deptName].totalKm += item.soKmThucTe || 0;
      map[deptName].totalCost += item.tongChiPhi || 0;
    });

    return Object.entries(map).filter(([_, val]) => val.count > 0 || val.totalKm > 0 || val.totalCost > 0);
  };

  const deptStats = aggregateStatsByDept();

  // Grand totals
  const totalKmDriven = results.reduce((acc, current) => acc + (current.soKmThucTe || 0), 0);
  const totalExpenditures = results.reduce((acc, current) => acc + (current.tongChiPhi || 0), 0);
  const totalGoogleKm = results.reduce((acc, current) => acc + (current.kmGoogle || 0), 0);

  // Formulate compiled automated body text for summary emails
  const compileDraftMailContent = () => {
    let summary = `Kính gửi Ban Điều Hành VNPAY,\n\nHệ thống thống kê báo cáo vận hành và đối soát chi phí Đặt Xe xin gửi số liệu chi tiết:\n`;
    summary += `Thời gian: từ ngày ${dateFrom} đến ngày ${dateTo}\n`;
    summary += `Tổng số chuyến đi ghi nhận: ${results.length} chuyến\n`;
    summary += `Tổng số KM thực tế di chuyển: ${totalKmDriven} KM\n`;
    summary += `Tổng chi phí phát sinh đối soát: ${totalExpenditures.toLocaleString('vi-VN')} VNĐ\n\n`;
    
    summary += `CHI TIẾT THEO PHÒNG BAN VÀ BỘ PHẬN:\n`;
    deptStats.forEach(([dept, calc]) => {
      summary += `- ${dept}: ${calc.count} chuyến | ${calc.totalKm} KM thực đi | Chi phí: ${calc.totalCost.toLocaleString('vi-VN')} VNĐ\n`;
    });

    summary += `\n* Danh sách chi tiết định dạng CSV đã được đính kèm tự động theo email này để đối soát hóa đơn giấy.\nTrân trọng,\nĐội ngũ VNPAY Dispatching.`;
    
    setMailBody(summary);
    setMailSubject(`[VNPAY_DISPATCH] Báo cáo điều xe từ ${dateFrom} đến ${dateTo}`);
    setIsMailBoxOpen(true);
  };

  const executeSendMailReport = () => {
    if (!mailTo || !mailTo.trim()) {
      alert('Vui lòng cung cấp email người nhận.');
      return;
    }

    onTriggerEmailReport(mailTo, mailSubject, mailBody, results.length);
    setIsMailBoxOpen(false);
  };

  // Convert table structure to download CSV
  const triggerExcelExport = () => {
    if (results.length === 0) {
      alert('Không có dữ liệu để xuất báo cáo.');
      return;
    }

    // Creating human readable CSV payload
    let csvContent = '\uFEFF'; // UTF-8 BOM indicator for Excel compliance
    csvContent += 'Mã lệnh,Ngày đi,Bộ phận,Mục đích,Điểm đi,Điểm đến,Thời gian đi,Tài xế,Trạng thái,Số KM thực tế,KM dự phòng,Tổng chi phí (VNĐ)\n';

    results.forEach(row => {
      const cells = [
        row.id,
        row.ngayDieuXe,
        row.phongBoPhan,
        row.mucDichCongTac,
        row.diemDi,
        row.diemDen,
        row.thoiGianXuatPhat,
        row.laiXe || 'Chưa gán',
        row.trangThaiLenh,
        row.soKmThucTe || 0,
        row.kmCuoiCung,
        row.tongChiPhi || 0
      ].map(val => `"${String(val).replace(/"/g, '""')}"`);

      csvContent += cells.join(',') + '\n';
    });

    // Create a temporary hidden link to download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.setAttribute('download', `VNPAY_Car_Dispatch_Report_${dateFrom}_to_${dateTo}.csv`);
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <div className="space-y-6">
      
      {/* Search Filter Widgets */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-md">
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-1.5">
          <BarChart2 className="w-4 h-4 text-blue-600" />
          Tiêu chí trích xuất dữ liệu vận hành
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5 items-end">
          
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase">Từ ngày *</label>
            <input 
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/20 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase">Đến ngày *</label>
            <input 
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/20 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase">Bộ phận yêu cầu</label>
            <select 
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-805 focus:border-blue-500"
            >
              <option value="">-- Tất cả Phòng Ban --</option>
              {DEPARTMENTS.map((dept, idx) => (
                <option key={idx} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase">Dòng xe sử dụng</label>
            <select 
              value={filterCar}
              onChange={(e) => setFilterCar(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-805 focus:border-blue-500"
            >
              <option value="">-- Tất cả Xe --</option>
              {CARS.map((car, idx) => (
                <option key={idx} value={car.name}>{car.name}</option>
              ))}
            </select>
          </div>

          <div>
            <button 
              type="button"
              onClick={compileDraftMailContent}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-black py-2 px-3 rounded-xl transition-all shadow border border-slate-700 uppercase"
            >
              📊 Lập báo cáo nhanh
            </button>
          </div>

        </div>
      </div>

      {/* Aggregate Counters Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Số lượt đi được lọc</span>
          <p className="text-xl font-black text-slate-900 font-mono mt-1">{results.length} Chuyến</p>
          <span className="text-[10px] text-slate-400 font-medium">Toàn hệ thống đặt</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Quãng đường thực tế</span>
          <p className="text-xl font-black text-blue-700 font-mono mt-1">{totalKmDriven.toLocaleString('vi-VN')} KM</p>
          <span className="text-[10px] text-slate-400 font-medium">Google dự kiến: {totalGoogleKm.toLocaleString('vi-VN')} km</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Tổng giá trị đối soát</span>
          <p className="text-xl font-black text-emerald-700 font-mono mt-1">{totalExpenditures.toLocaleString('vi-VN')}đ</p>
          <span className="text-[10px] text-slate-400 font-medium">Lệ phí cầu đường, vé, xăng bãi</span>
        </div>

        <div className="bg-gradient-to-br from-blue-700 to-indigo-800 p-4 rounded-2xl text-white text-center flex flex-col justify-between">
          <span className="text-[10px] uppercase font-bold text-blue-200 tracking-wider">Tác Vụ Báo Cáo</span>
          <div className="flex gap-2.5 mt-2 justify-center">
            <button 
              type="button" 
              onClick={triggerExcelExport}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 border border-emerald-500 text-[11px] font-bold flex items-center gap-1 transition-all"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Tải CSV
            </button>
            <button 
              type="button" 
              onClick={compileDraftMailContent}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 border border-blue-500 text-[11px] font-bold flex items-center gap-1 transition-all"
            >
              <Mail className="w-3.5 h-3.5" />
              Gửi Mail
            </button>
          </div>
        </div>

      </div>

      {/* Main Results Board */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left: Table details (7 cols) */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-md p-4 overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider">Nhật ký tuyến đi chi tiết</span>
            <span className="text-[10px] font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-500">Khớp: {results.length} bản ghi</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 font-bold text-slate-500 border-b border-slate-100">
                  <th className="py-2.5 px-3">Mã lệnh</th>
                  <th className="py-2.5 px-3">Ngày</th>
                  <th className="py-2.5 px-3">Phòng ban</th>
                  <th className="py-2.5 px-3">Lộ trình</th>
                  <th className="py-2.5 px-3 text-center">Thực tế (KM)</th>
                  <th className="py-2.5 px-3 text-center">Trạng thái</th>
                  <th className="py-2.5 px-3 text-right">Chi phí</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-450 font-medium">Không tìm thấy lệnh đặt xe nào khớp bộ lọc</td>
                  </tr>
                ) : (
                  results.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/40 text-slate-700">
                      <td className="py-2.5 px-3 font-semibold text-blue-700">{row.id}</td>
                      <td className="py-2.5 px-3 truncate max-w-[80px]">{row.ngayDieuXe}</td>
                      <td className="py-2.5 px-3 truncate max-w-[120px]" title={row.phongBoPhan}>{row.phongBoPhan}</td>
                      <td className="py-2.5 px-3 max-w-[160px] truncate" title={`${row.diemDi} ➜ ${row.diemDen}`}>
                        {row.diemDen}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold font-mono">{row.soKmThucTe || '--'}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          row.trangThaiLenh === 'Hoàn thành' ? 'bg-slate-100 text-slate-600' :
                          row.trangThaiLenh === 'Đã duyệt' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {row.trangThaiLenh}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        {row.tongChiPhi ? `${row.tongChiPhi.toLocaleString('vi-VN')} đ` : '--'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Department breakdown stats charts (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-md p-5 space-y-4">
          <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider border-b border-slate-100 pb-2">
            Thống kê tiêu thụ theo Bộ phận/Ban
          </h4>

          {deptStats.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">Chưa có số liệu tổng hợp trong khoảng thời gian này</div>
          ) : (
            <div className="space-y-4">
              {deptStats.map(([dept, calc], index) => {
                const percentage = totalKmDriven > 0 ? Math.round((calc.totalKm / totalKmDriven) * 100) : 0;
                return (
                  <div key={index} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-extrabold text-slate-800 truncate max-w-[200px]" title={dept}>
                        {dept}
                      </span>
                      <span className="text-[10px] font-black text-slate-500 font-mono">
                        {calc.count} chuyến ({calc.totalKm} km)
                      </span>
                    </div>

                    {/* Styled tailwind progress bar */}
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div 
                        style={{ width: `${Math.max(4, percentage)}%` }} 
                        className="h-full bg-indigo-600 rounded-full" 
                      />
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
                      <span>{percentage}% Tổng Km di chuyển</span>
                      <span className="font-bold text-slate-600">{calc.totalCost.toLocaleString('vi-VN')} VNĐ</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Compose and send automated Email Drawer Dialog */}
      {isMailBoxOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-[scaleUp_0.15s_ease-out]">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-blue-300">Gửi Mail Báo Cáo Thống Kê</span>
              <button onClick={() => setIsMailBoxOpen(false)} className="text-white hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-600">Địa chỉ email nhận (Phân tách bằng dấu phẩy) *</label>
                <input 
                  type="text" 
                  value={mailTo}
                  onChange={(e) => setMailTo(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600">Tiêu đề tiêu đề *</label>
                <input 
                  type="text" 
                  value={mailSubject}
                  onChange={(e) => setMailSubject(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 font-semibold mb-1">Nội dung thư biên soạn</label>
                <textarea 
                  rows={8}
                  value={mailBody}
                  onChange={(e) => setMailBody(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/40 p-3.5 text-xs text-slate-800 outline-none font-mono focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setIsMailBoxOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Hủy bỏ
                </button>
                <button 
                  type="button" 
                  onClick={executeSendMailReport}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-xs uppercase shadow-lg shadow-blue-500/15"
                >
                  Xác nhận Gửi Email report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
