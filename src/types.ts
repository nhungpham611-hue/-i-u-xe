/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type OrderStatus = 'Mới' | 'Đã duyệt' | 'Đang thực hiện' | 'Hoàn thành' | 'Huỷ' | 'Từ chối';

export interface CarOrder {
  id: string; // Mã lệnh điều xe (e.g. DPX-20260528-1234)
  ngayDieuXe: string; // Ngày điều xe
  phongBoPhan: string; // Phòng/Bộ phận
  team: string; // Team
  nguoiDeNghi: string; // Người đề nghị
  sdtLienHe: string; // Số điện thoại liên hệ
  mucDichCongTac: string; // Mục đích công tác
  diemDi: string; // Điểm đi
  diemDen: string; // Điểm đến
  thoiGianXuatPhat: string; // ISO String / formatted datetime
  thoiGianKetThuc: string; // ISO String / formatted datetime
  
  // Admin assigns these
  xeSuDung?: string; // Xe sử dụng
  bienSo?: string; // Biển số
  laiXe?: string; // Lái xe
  emailLaiXe?: string; // Email Lái xe
  
  trangThaiLenh: OrderStatus; // Trạng thái lệnh
  
  // Distances and Times
  kmGoogle: number; // KM dự kiến tự động
  kmDieuChinh?: number; // KM điều chỉnh do người dùng nhập
  kmCuoiCung: number; // KM cuối cùng dùng tính rule (bằng kmDieuChinh nếu có, ngược lại kmGoogle)
  thoiGianDuKien: string; // Thời gian di chuyển ước tính
  
  // Rule details
  cheDoUuTien: 'P1' | 'P2' | 'P3' | 'P2-Lite'; // Mức ưu tiên
  diemUuTien: number; // Điểm ưu tiên (0 - 100)
  canhBaoRule: string; // Cảnh báo rule
  dieuKienDuyet: string; // Điều kiện duyệt
  chienLuocDieuPhoi: string; // Chiến lược điều phối
  
  // Meeting details
  soDonViHenGap: number; // Số đơn vị/chi nhánh hẹn gặp
  soNhanSuDiCung: number; // Số nhân sự đi cùng (không tính người tạo/hoặc tính thêm)
  keHoachDiem1?: string; // Kế hoạch điểm làm việc 1
  keHoachDiem2?: string; // Kế hoạch điểm làm việc 2
  keHoachDiem3?: string; // Kế hoạch điểm làm việc 3
  
  ghiChu?: string; // Ghi chú
  
  // Tracking / Closing info (filled by driver / updated by admin)
  kmTruocKhiDi?: number;
  kmKhiKetThuc?: number;
  soKmThucTe?: number;
  phiCauDuong?: number;
  phiGuiXe?: number;
  chiPhiSuaChua?: number;
  chiPhiKhac?: number;
  tongChiPhi?: number;
  
  lyDoTuChoi?: string;
  lyDoHuy?: string;
}

export interface EmailLog {
  id: string;
  timestamp: string;
  sender: string;
  recipients: string;
  cc?: string;
  subject: string;
  body: string;
  type: 'create' | 'approve' | 'reject' | 'cancel';
}

// Initial Mockup lists matching the DANH_MUC spreadsheet
export const DEPARTMENTS = [
  'Khối Kinh Doanh Toàn Quốc',
  'Phòng Phát Triển Dự Án',
  'Phòng Công Nghệ Thông Tin',
  'Trung Tâm Vận Hành VNPAY',
  'Phòng Hành Chính Nhân Sự',
  'Phòng Kế Toán Tài Chính',
  'Phòng Marketing',
  'Phòng Chăm Sóc Khách Hàng (QA)'
];

export const TEAMS = [
  'Team Merchant HN',
  'Team Merchant HCM',
  'Team Core Dev',
  'Team Ops & Support',
  'Team HR',
  'Team QA',
  'Team Brand Marketing',
  'Team Partnership & Sales'
];

export const CARS = [
  { name: 'Toyota Camry', plate: '30F-123.45' },
  { name: 'Kia Carnival', plate: '30G-987.65' },
  { name: 'VinFast VF8', plate: '30H-111.22' },
  { name: 'Ford Everest', plate: '30K-456.78' },
  { name: 'Hyundai SantaFe', plate: '30A-555.55' }
];

export const DRIVERS = [
  { name: 'Nguyễn Văn Hùng', email: 'hungnv@vnpay.vn', phone: '0912345678' },
  { name: 'Trần Minh Đức', email: 'ductm@vnpay.vn', phone: '0987654321' },
  { name: 'Phạm Thành Long', email: 'longpt@vnpay.vn', phone: '0901234567' },
  { name: 'Lê Hoàng Anh', email: 'anhlh@vnpay.vn', phone: '0933334444' },
  { name: 'Vũ Đức Thịnh', email: 'thinhvd@vnpay.vn', phone: '0955556666' }
];

export const PURPOSES = [
  'Họp đối tác chiến lược',
  'Hẹn gặp chi nhánh ngân hàng (VCB, BIDV, Agribank)',
  'Công tác tỉnh xa (Biên Hòa, Bình Dương, Long An)',
  'Đi nghiệm thu dự án',
  'Gặp khách hàng ký hợp đồng',
  'Đại hội chi nhánh hỗ trợ kỹ thuật',
  'Hành chính nội bộ / Khác'
];
