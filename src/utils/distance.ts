/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CarOrder } from '../types';

/**
 * Calculates a highly realistic simulated route distance (KM) and duration
 * between point A (origin) and point B (destination) in Vietnam.
 */
export function estimateRouteDistance(origin: string, destination: string): { km: number; duration: string; ok: boolean; message: string } {
  const from = (origin || '').trim().toLowerCase();
  const to = (destination || '').trim().toLowerCase();

  if (!from || !to) {
    return { km: 0, duration: '', ok: false, message: 'Nhập đầy đủ Điểm đi và Điểm đến để tính toán KM.' };
  }

  if (from.length < 8 || to.length < 8) {
    return { km: 0, duration: '', ok: false, message: 'Địa chỉ quá ngắn. Vui lòng ghi rõ Số nhà, Tên đường, Quận/Huyện, Tỉnh/Thành.' };
  }

  // Common routes simulation to make the system feel absolute authentic
  let estimatedKm = 12.5; // Default distance inside HN or HCMC
  let travelSpeed = 35; // km/h average in city

  // HN to suburban / other provinces
  if (
    (from.includes('hà nội') || from.includes('hn')) &&
    (to.includes('hải phòng') || to.includes('hp'))
  ) {
    estimatedKm = 122.3;
    travelSpeed = 80;
  } else if (
    (from.includes('hà nội') || from.includes('hn')) &&
    (to.includes('quảng ninh') || to.includes('hạ long'))
  ) {
    estimatedKm = 154.5;
    travelSpeed = 75;
  } else if (
    (from.includes('hà nội') || from.includes('hn')) &&
    (to.includes('vĩnh phúc') || to.includes('vĩnh yên'))
  ) {
    estimatedKm = 55.2;
    travelSpeed = 50;
  } else if (
    (from.includes('hà nội') || from.includes('hn')) &&
    (to.includes('thái nguyên') || to.includes('tn'))
  ) {
    estimatedKm = 76.8;
    travelSpeed = 65;
  } else if (
    (from.includes('hà nội') || from.includes('hn')) &&
    (to.includes('bắc ninh') || to.includes('bn'))
  ) {
    estimatedKm = 32.1;
    travelSpeed = 45;
  }
  
  // HCMC (Sài Gòn) to provinces
  else if (
    (from.includes('hồ chí minh') || from.includes('hcm') || from.includes('sài gòn') || from.includes('sg')) &&
    (to.includes('vũng tàu') || to.includes('vt'))
  ) {
    estimatedKm = 96.5;
    travelSpeed = 55;
  } else if (
    (from.includes('hồ chí minh') || from.includes('hcm') || from.includes('sài gòn') || from.includes('sg')) &&
    (to.includes('biên hòa') || to.includes('đồng nai') || to.includes('đn'))
  ) {
    estimatedKm = 34.8;
    travelSpeed = 40;
  } else if (
    (from.includes('hồ chí minh') || from.includes('hcm') || from.includes('sài gòn') || from.includes('sg')) &&
    (to.includes('bình dương') || to.includes('thủ dầu một'))
  ) {
    estimatedKm = 28.2;
    travelSpeed = 38;
  } else if (
    (from.includes('hồ chí minh') || from.includes('hcm') || from.includes('sài gòn') || from.includes('sg')) &&
    (to.includes('cần thơ') || to.includes('ct'))
  ) {
    estimatedKm = 169.0;
    travelSpeed = 60;
  } else if (
    (from.includes('hồ chí minh') || from.includes('hcm') || from.includes('sài gòn') || from.includes('sg')) &&
    (to.includes('long thanh') || to.includes('long thành'))
  ) {
    estimatedKm = 42.5;
    travelSpeed = 45;
  } else if (
    (from.includes('hồ chí minh') || from.includes('hcm') || from.includes('sài gòn') || from.includes('sg')) &&
    (to.includes('long an') || to.includes('tân an'))
  ) {
    estimatedKm = 48.0;
    travelSpeed = 45;
  } else if (
    from.includes('biên hòa') && to.includes('vũng tàu')
  ) {
    estimatedKm = 85.0;
    travelSpeed = 55;
  } else {
    // Arbitrary address hashing to maintain realistic and persistent calculation for any other inputs
    let hash = 0;
    const combinedStr = from + to;
    for (let i = 0; i < combinedStr.length; i++) {
      hash = combinedStr.charCodeAt(i) + ((hash << 5) - hash);
    }
    const seedValue = Math.abs(hash) % 250;
    
    // Categorize by address content
    if (from.includes('tỉnh') || to.includes('tỉnh') || from.includes('tp.') !== to.includes('tp.')) {
      estimatedKm = 65 + seedValue; // provincial route
      travelSpeed = 55;
    } else {
      estimatedKm = 2 + (seedValue % 28); // city route (2 to 30km)
      travelSpeed = 25;
    }
  }

  // Formulate duration
  const totalMinutes = Math.round((estimatedKm / travelSpeed) * 60);
  let durationStr = '';
  if (totalMinutes < 60) {
    durationStr = `${totalMinutes} phút`;
  } else {
    const hrs = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    durationStr = mins > 0 ? `${hrs} giờ ${mins} phút` : `${hrs} giờ`;
  }

  return {
    km: Math.round(estimatedKm * 10) / 10,
    duration: durationStr,
    ok: true,
    message: 'Tính toán hành trình thành công'
  };
}

/**
 * Calculates current priority status, priority score and rule warning warnings for a car booking form.
 */
export function evaluateOrderPriority(
  order: Partial<CarOrder>,
  currentDateStr: string = new Date().toISOString()
) {
  const km = Number(order.kmCuoiCung || order.kmGoogle || 0);
  const startStr = order.thoiGianXuatPhat || '';
  const branchCount = Number(order.soDonViHenGap || 0);
  const peopleCount = Number(order.soNhanSuDiCung || 1);

  const plan1 = (order.keHoachDiem1 || '').trim();
  const plan2 = (order.keHoachDiem2 || '').trim();
  const plan3 = (order.keHoachDiem3 || '').trim();

  const planCount = [plan1, plan2, plan3].filter(Boolean).length;
  
  // Calculate hours booked in advance
  let hoursBefore = 0;
  if (startStr) {
    try {
      const departureTime = new Date(startStr).getTime();
      const creationTime = new Date(currentDateStr).getTime();
      hoursBefore = (departureTime - creationTime) / (3600 * 1000);
    } catch {
      hoursBefore = 0;
    }
  }

  let level: 'P1' | 'P2' | 'P3' | 'P2-Lite' = 'P2-Lite';
  let score = 55;
  let condition = 'Tuyến trung bình từ 10km đến 60km.';
  let strategy = 'Duyệt điều xe khi không ảnh hưởng lịch các tuyến ưu tiên cao (P1/P2).';
  const warnings: string[] = [];

  if (km > 100) {
    level = 'P1';
    score = 100;
    condition = 'Tuyến tỉnh xa >100km. Bắt buộc có lịch làm việc tối thiểu 2 đơn vị/chi nhánh hoặc 2 điểm làm việc.';
    strategy = 'Ưu tiên duyệt xe tuyệt đối nếu đủ điều kiện.';

    if (branchCount < 2 && planCount < 2) {
      score -= 35;
      warnings.push('P1 yêu cầu tối thiểu 2 đơn vị hẹn gặp hoặc 2 điểm làm việc thực tế.');
    }

    if (hoursBefore < 24) {
      score -= 20;
      warnings.push('Đặt xe chưa đủ 24h: P1 yêu cầu đặt trước ít nhất 24 giờ để sắp xếp điều xe.');
    }
  } else if (km > 60) {
    level = 'P2';
    score = 75;
    condition = 'Tuyến trung bình >60km. Khuyến nghị gộp các lịch trình làm việc gần nhau.';
    strategy = 'Bắt buộc gộp lịch làm việc và chạy nhiều điểm trong cùng một buổi.';

    if (branchCount < 1 && planCount < 1) {
      score -= 15;
      warnings.push('P2 nên nhập ít nhất 1 điểm làm việc/kế hoạch hẹn gặp cụ thể.');
    }

    if (hoursBefore < 24) {
      score -= 15;
      warnings.push('Đặt xe chưa đủ 24h: Tuyến P2 khuyến nghị đăng ký sớm trước ít nhất 24 giờ.');
    }
  } else if (km > 0 && km < 10) {
    level = 'P3';
    score = 35;
    condition = 'Tuyến ngắn nội thành <10km. Chỉ duyệt đi xe công khi trống lịch hoàn toàn.';
    strategy = 'Khuyến khích sử dụng phương tiện chủ động bên ngoài (Grab/Taxi/Phí cá nhân). Không giữ xe quá sớm.';

    if (hoursBefore > 12) {
      score -= 15;
      warnings.push('Tuyến ngắn đặt quá sớm (>12h). Hãy ưu tiên đặt xe sát giờ hoặc đi Grab/Taxi nếu cần kíp.');
    }
  } else {
    // 10km to 60km (P2-Lite)
    level = 'P2-Lite';
    score = 55;
    condition = 'Tuyến di chuyển trung bình - ngắn (10km - 60km).';
    strategy = 'Duyệt điều xe linh hoạt đảm bảo tối ưu lộ trình nội/ngoại ô.';

    if (hoursBefore < 12) {
      score -= 5;
      warnings.push('Nên đặt xe trước ít nhất 12 giờ để Admin kịp sắp đặt xe rảnh.');
    }
  }

  // Additional positive factors for prioritizing
  if (peopleCount >= 3) {
    score += 8; // Group booking has higher efficiency
  }
  if (planCount >= 2) {
    score += 10; // Multiple spots increases vehicle optimization
  }
  if (branchCount >= 2) {
    score += 12; // Meeting multiple banking partners increases business score
  }

  // Standardize score bounds between 0 and 100
  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    level,
    score,
    warning: warnings.join(' | '),
    warningsArray: warnings,
    condition,
    strategy,
    hoursBefore: Math.max(0, Math.round(hoursBefore * 10) / 10)
  };
}
