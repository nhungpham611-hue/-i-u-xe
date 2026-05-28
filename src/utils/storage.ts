/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CarOrder, EmailLog } from '../types';
import { evaluateOrderPriority } from './distance';

const STORAGE_ORDERS_KEY = 'vnpay_dispatch_orders_v4';
const STORAGE_EMAILS_KEY = 'vnpay_dispatch_emails_v4';

// Helper to formulate a Vietnamese Date & Time string for mock logs
function getFutureDateStr(daysOffset: number, hoursOffset: number = 9): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  d.setHours(hoursOffset, 0, 0, 0);
  return d.toISOString().slice(0, 16); // format for datetime-local input matches
}

const mockOrders: CarOrder[] = [
  {
    id: 'DPX-20260528-5912',
    ngayDieuXe: '28/05/2026',
    phongBoPhan: 'Khối Kinh Doanh Toàn Quốc',
    team: 'Team Partnership & Sales',
    nguoiDeNghi: 'nhung.pham611@gmail.com',
    sdtLienHe: '0912345678',
    mucDichCongTac: 'Hẹn gặp chi nhánh ngân hàng (VCB, BIDV, Agribank)',
    diemDi: 'Toà nhà VNPAY, 22 Láng Hạ, Đống Đa, Hà Nội',
    diemDen: 'Chi nhánh Vietcombank Hải Phòng, Hải Phòng',
    thoiGianXuatPhat: getFutureDateStr(1, 8), // Tomorrow at 08:00
    thoiGianKetThuc: getFutureDateStr(1, 18), // Tomorrow at 18:00
    trangThaiLenh: 'Mới',
    kmGoogle: 122.3,
    kmCuoiCung: 122.3,
    thoiGianDuKien: '1 giờ 45 phút',
    cheDoUuTien: 'P1',
    diemUuTien: 87,
    canhBaoRule: '', // Initially clear, we evaluate dynamically
    dieuKienDuyet: 'Tuyến tỉnh xa >100km. Bắt buộc có lịch làm việc tối thiểu 2 đơn vị/chi nhánh hoặc 2 điểm làm việc.',
    chienLuocDieuPhoi: 'Ưu tiên duyệt xe tuyệt đối nếu đủ điều kiện.',
    soDonViHenGap: 2,
    soNhanSuDiCung: 3,
    keHoachDiem1: 'Họp với Vietcombank Hải Phòng lúc 10h00',
    keHoachDiem2: 'Làm việc với BIDV Hải Phòng lúc 14h30',
    ghiChu: 'Mang theo tài liệu hợp đồng Merchant quốc tế'
  },
  {
    id: 'DPX-20260528-7711',
    ngayDieuXe: '28/05/2026',
    phongBoPhan: 'Phòng Phát Triển Dự Án',
    team: 'Team Merchant HCM',
    nguoiDeNghi: 'nhung.pham611@gmail.com',
    sdtLienHe: '0987654321',
    mucDichCongTac: 'Công tác tỉnh xa (Biên Hòa, Bình Dương, Long An)',
    diemDi: 'Văn phòng VNPAY, Q.1, TP. Hồ Chí Minh',
    diemDen: 'Vietcombank Chi Nhánh Biên Hòa, Đồng Nai',
    thoiGianXuatPhat: getFutureDateStr(2, 9), // Two days from now at 09:00
    thoiGianKetThuc: getFutureDateStr(2, 17), // Two days from now at 17:00
    xeSuDung: 'Kia Carnival',
    bienSo: '30G-987.65',
    laiXe: 'Nguyễn Văn Hùng',
    emailLaiXe: 'hungnv@vnpay.vn',
    trangThaiLenh: 'Đã duyệt',
    kmGoogle: 34.8,
    kmDieuChinh: 38.0,
    kmCuoiCung: 38.0,
    thoiGianDuKien: '50 phút',
    cheDoUuTien: 'P2-Lite',
    diemUuTien: 63,
    canhBaoRule: '',
    dieuKienDuyet: 'Tuyến di chuyển trung bình - ngắn (10km - 60km).',
    chienLuocDieuPhoi: 'Duyệt điều xe linh hoạt đảm bảo tối ưu lộ trình nội/ngoại ô.',
    soDonViHenGap: 1,
    soNhanSuDiCung: 2,
    keHoachDiem1: 'Gặp Giám đốc chi nhánh VCB Đồng Nai thương thảo biểu phí merchant.',
    ghiChu: 'Lịch đi gấp hỗ trợ dự án ngân hàng số VCB.'
  },
  {
    id: 'DPX-20260527-3112',
    ngayDieuXe: '27/05/2026',
    phongBoPhan: 'Phòng Công Nghệ Thông Tin',
    team: 'Team Core Dev',
    nguoiDeNghi: 'hoangnv@vnpay.vn',
    sdtLienHe: '0901234567',
    mucDichCongTac: 'Họp đối tác chiến lược',
    diemDi: 'Toà nhà VNPAY, 22 Láng Hạ, Đống Đa, Hà Nội',
    diemDen: 'Trung tâm dữ liệu Hòa Lạc, Thạch Thất, Hà Nội',
    thoiGianXuatPhat: getFutureDateStr(-1, 8), // Yesterday at 08:00
    thoiGianKetThuc: getFutureDateStr(-1, 16), // Yesterday at 16:00
    xeSuDung: 'VinFast VF8',
    bienSo: '30H-111.22',
    laiXe: 'Trần Minh Đức',
    emailLaiXe: 'ductm@vnpay.vn',
    trangThaiLenh: 'Hoàn thành',
    kmGoogle: 32.1,
    kmCuoiCung: 32.1,
    thoiGianDuKien: '45 phút',
    cheDoUuTien: 'P2-Lite',
    diemUuTien: 55,
    canhBaoRule: '',
    dieuKienDuyet: 'Tuyến di chuyển trung bình - ngắn (10km - 60km).',
    chienLuocDieuPhoi: 'Duyệt điều xe linh hoạt đảm bảo tối ưu lộ trình nội/ngoại ô.',
    soDonViHenGap: 0,
    soNhanSuDiCung: 1,
    ghiChu: 'Bảo trì máy chủ Core định kỳ',
    kmTruocKhiDi: 12450,
    kmKhiKetThuc: 12515,
    soKmThucTe: 65,
    phiCauDuong: 40000,
    phiGuiXe: 20000,
    chiPhiSuaChua: 0,
    chiPhiKhac: 0,
    tongChiPhi: 60000
  },
  {
    id: 'DPX-20260528-9931',
    ngayDieuXe: '28/05/2026',
    phongBoPhan: 'Trung Tâm Vận Hành VNPAY',
    team: 'Team Ops & Support',
    nguoiDeNghi: 'phucnd@vnpay.vn',
    sdtLienHe: '0955556666',
    mucDichCongTac: 'Hành chính nội bộ / Khác',
    diemDi: 'Toà nhà VNPAY, 22 Láng Hạ, Đống Đa, Hà Nội',
    diemDen: 'Chi nhánh VNPAY Ba Đình, Hà Nội',
    thoiGianXuatPhat: getFutureDateStr(0, 10), // Today at 10:00
    thoiGianKetThuc: getFutureDateStr(0, 12), // Today at 12:00
    trangThaiLenh: 'Từ chối',
    kmGoogle: 4.2,
    kmCuoiCung: 4.2,
    thoiGianDuKien: '15 phút',
    cheDoUuTien: 'P3',
    diemUuTien: 20,
    canhBaoRule: 'Tuyến ngắn đặt quá sớm (>12h). Hãy ưu tiên đặt xe sát giờ hoặc đi Grab/Taxi nếu cần kíp.',
    dieuKienDuyet: 'Tuyến ngắn nội thành <10km. Chỉ duyệt đi xe công khi trống lịch hoàn toàn.',
    chienLuocDieuPhoi: 'Khuyến khích sử dụng phương tiện chủ động bên ngoài (Grab/Taxi/Phí cá nhân). Không giữ xe quá sớm.',
    soDonViHenGap: 0,
    soNhanSuDiCung: 1,
    lyDoTuChoi: 'Quãng đường di chuyển ngắn nội ô <5km, đội xe đang kẹt lịch phục vụ các đoàn tỉnh xa P1. Khuyến cáo bộ phận di chuyển bằng Grab/Taxi và khai báo hoàn chi phí.'
  }
];

export function getSavedOrders(): CarOrder[] {
  const data = localStorage.getItem(STORAGE_ORDERS_KEY);
  if (!data) {
    // Populate base evaluations first
    const evaluated = mockOrders.map(o => {
      const evaluation = evaluateOrderPriority(o, o.thoiGianXuatPhat ? new Date(new Date(o.thoiGianXuatPhat).getTime() - 36 * 3600 * 1000).toISOString() : undefined);
      return {
        ...o,
        cheDoUuTien: evaluation.level,
        diemUuTien: evaluation.score,
        canhBaoRule: evaluation.warning,
        dieuKienDuyet: evaluation.condition,
        chienLuocDieuPhoi: evaluation.strategy
      } as CarOrder;
    });
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(evaluated));
    return evaluated;
  }
  return JSON.parse(data);
}

export function saveOrders(orders: CarOrder[]): void {
  localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(orders));
}

// System-wide email simulator logger
const initialEmails: EmailLog[] = [
  {
    id: 'ML-001',
    timestamp: new Date(Date.now() - 3600 * 1000 * 4).toLocaleString('vi-VN'),
    sender: 'system@vnpay-dispatch.vn',
    recipients: 'nhungpth1@vnpay.vn, nhung.pham611@gmail.com',
    subject: '[VNPAY] Có lệnh điều xe mới - DPX-20260528-5912',
    body: `
      <div style="font-family:Arial,sans-serif;border:1px solid #0076ff;border-radius:14px;padding:22px;max-width:680px;margin:auto">
        <h2 style="color:#0076ff;margin-top:0">🚙 Có lệnh điều xe mới</h2>
        <div style="background:#f0f7ff;border-radius:12px;padding:14px;margin-bottom:16px">
          <p style="margin:6px 0"><b>Mã lệnh:</b> DPX-20260528-5912</p>
          <p style="margin:6px 0"><b>Trạng thái:</b> Chờ Duyệt</p>
          <p style="margin:6px 0"><b>Người đề nghị:</b> nhung.pham611@gmail.com</p>
          <p style="margin:6px 0"><b>SĐT:</b> 0912345678</p>
        </div>
        <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin-bottom:16px">
          <p style="margin:6px 0"><b>Mục đích:</b> Hẹn gặp chi nhánh ngân hàng (VCB, BIDV, Agribank)</p>
          <p style="margin:6px 0"><b>Lộ trình:</b> Toà nhà VNPAY, 22 Láng Hạ, Đống Đa, Hà Nội ➜ Vietcombank Hải Phòng</p>
          <p style="margin:6px 0"><b>KM dự kiến:</b> 122.3 km (Mức độ ưu tiên: P1 - Điểm ưu tiên: 87/100)</p>
        </div>
      </div>
    `,
    type: 'create'
  }
];

export function getSavedEmails(): EmailLog[] {
  const data = localStorage.getItem(STORAGE_EMAILS_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_EMAILS_KEY, JSON.stringify(initialEmails));
    return initialEmails;
  }
  return JSON.parse(data);
}

export function saveEmails(emails: EmailLog[]): void {
  localStorage.setItem(STORAGE_EMAILS_KEY, JSON.stringify(emails));
}

export function addEmailLog(email: Omit<EmailLog, 'id' | 'timestamp'>) {
  const emails = getSavedEmails();
  const idStr = 'ML-' + Math.floor(Math.random() * 90000 + 10000);
  const newEmail: EmailLog = {
    ...email,
    id: idStr,
    timestamp: new Date().toLocaleString('vi-VN')
  };
  emails.unshift(newEmail);
  saveEmails(emails);
  return newEmail;
}
