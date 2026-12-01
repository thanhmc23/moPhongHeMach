import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Heart,
  Activity,
  Droplets,
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  Eye,
  EyeOff,
  ArrowRight,
  Info,
  ShieldAlert,
  Gauge,
  Layers,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

// ============================================================================
// DỮ LIỆU KHOA HỌC CHO ỨNG DỤNG
// ============================================================================

const VESSEL_DATA = {
  artery: {
    id: 'artery',
    name: 'Động mạch',
    enName: 'Artery',
    color: '#e11d48',
    bgLight: 'bg-rose-50',
    borderLight: 'border-rose-200',
    textAccent: 'text-rose-600',
    summary: 'Dẫn máu từ tim đến các cơ quan với vận tốc lớn và áp lực cao.',
    layers: [
      {
        id: 'connective',
        name: 'Lớp mô liên kết (ngoài cùng)',
        desc: 'Gồm các sợi collagen bền chắc giúp bảo vệ mạch máu và giữ cố định động mạch với các mô xung quanh.'
      },
      {
        id: 'muscle',
        name: 'Lớp cơ trơn & sợi đàn hồi (giữa)',
        desc: 'Rất dày và phát triển mạnh. Giúp động mạch chịu được áp lực máu rất lớn từ tim bơm ra và co dãn nhịp nhàng để duy trì dòng chảy liên tục.'
      },
      {
        id: 'endothelium',
        name: 'Lớp biểu mô (trong cùng)',
        desc: 'Lớp tế bào nhẵn mịn tiếp xúc trực tiếp với máu, giúp giảm tối đa ma sát khi máu chảy với tốc độ cao.'
      },
      {
        id: 'lumen',
        name: 'Lòng mạch',
        desc: 'Hẹp hơn so với tĩnh mạch cùng cỡ, góp phần duy trì áp suất (huyết áp) cao trong động mạch.'
      }
    ]
  },
  vein: {
    id: 'vein',
    name: 'Tĩnh mạch',
    enName: 'Vein',
    color: '#2563eb',
    bgLight: 'bg-blue-50',
    borderLight: 'border-blue-200',
    textAccent: 'text-blue-600',
    summary: 'Dẫn máu từ các cơ quan trở về tim với áp lực thấp; các tĩnh mạch lớn ở chân có van cho máu đi theo 1 chiều về tim.',
    layers: [
      {
        id: 'connective',
        name: 'Lớp mô liên kết (ngoài cùng)',
        desc: 'Mỏng hơn so với động mạch, có chức năng bảo vệ thành mạch.'
      },
      {
        id: 'muscle',
        name: 'Lớp cơ trơn (giữa)',
        desc: 'Mỏng hơn nhiều so với động mạch vì máu trong tĩnh mạch chịu áp lực rất thấp.'
      },
      {
        id: 'endothelium',
        name: 'Lớp biểu mô (trong cùng)',
        desc: 'Lớp tế bào lót mặt trong; ở các tĩnh mạch lớn ở chân gấp nếp tạo thành van tĩnh mạch.'
      },
      {
        id: 'valve',
        name: 'Van tĩnh mạch (Đặc trưng)',
        desc: 'Cấu tạo hình tổ chim chỉ mở theo một chiều hướng về tim. Khi máu có xu hướng chảy ngược do trọng lực, van đóng chặt lại để giữ máu.'
      }
    ]
  },
  capillary: {
    id: 'capillary',
    name: 'Mao mạch',
    enName: 'Capillary',
    color: '#7c3aed',
    bgLight: 'bg-violet-50',
    borderLight: 'border-violet-200',
    textAccent: 'text-violet-600',
    summary: 'Nối động mạch nhỏ nhất (tiểu động mạch) với tĩnh mạch nhỏ nhất (tiểu tĩnh mạch), là nơi thực hiện trao đổi chất giữa máu và tế bào cơ thể.',
    layers: [
      {
        id: 'endothelium',
        name: 'Thành 1 lớp tế bào biểu mô dẹt',
        desc: 'Cực kỳ mỏng (chỉ gồm 1 lớp tế bào biểu mô dẹt) giúp các phân tử khí O₂, chất dinh dưỡng và sản phẩm bài tiết dễ dàng đi qua.'
      },
      {
        id: 'pores',
        name: 'Các lỗ nhỏ & số lượng lớn',
        desc: 'Có các lỗ nhỏ cho phép chất đi qua giữa máu và dịch mô. Số lượng mao mạch rất lớn tạo diện tích trao đổi chất 500 – 700 m².'
      },
      {
        id: 'lumen',
        name: 'Kích thước siêu nhỏ',
        desc: 'Đường kính 5 – 10 µm (tài liệu ảnh ghi 5 – 10 m), dài 0,4 – 0,2 mm, vừa đủ cho hồng cầu xếp hàng một di chuyển chậm để tối ưu trao đổi chất.'
      }
    ]
  }
};

const PRESSURE_SEGMENTS = [
  { name: 'ĐM chủ', fullName: 'Động mạch chủ', systolic: 120, diastolic: 80, mean: 100, reason: 'Gần tim nhất, chịu lực đẩy trực tiếp từ tâm thất trái nên huyết áp cao nhất và dao động mạnh theo nhịp tim.' },
  { name: 'ĐM lớn', fullName: 'Động mạch lớn', systolic: 112, diastolic: 76, mean: 92, reason: 'Huyết áp giảm nhẹ do ma sát với thành mạch, vẫn còn dao động rõ giữa tâm thu và tâm trương.' },
  { name: 'Tiểu ĐM', fullName: 'Tiểu động mạch', systolic: 65, diastolic: 55, mean: 60, reason: 'Lòng mạch thu nhỏ đột ngột tạo sức cản ngoại biên lớn nhất, làm huyết áp tụt mạnh và giảm biên độ dao động.' },
  { name: 'Mao mạch', fullName: 'Mao mạch', systolic: 25, diastolic: 25, mean: 25, reason: 'Áp lực giảm thấp (~15–35 mmHg) và chảy đều, giúp bảo vệ thành mao mạch mỏng và tạo điều kiện trao đổi chất.' },
  { name: 'Tiểu TM', fullName: 'Tiểu tĩnh mạch', systolic: 12, diastolic: 12, mean: 12, reason: 'Năng lượng co bóp của tim đã tiêu hao gần hết do ma sát dọc chiều dài hệ mạch.' },
  { name: 'Tĩnh mạch', fullName: 'Tĩnh mạch lớn', systolic: 6, diastolic: 6, mean: 6, reason: 'Huyết áp rất thấp, máu về tim nhờ sức hút của lồng ngực, co bóp cơ vân và hệ thống van tĩnh mạch.' },
  { name: 'TM chủ', fullName: 'Tĩnh mạch chủ', systolic: 2, diastolic: 0, mean: 1, reason: 'Huyết áp giảm về gần 0 mmHg ngay trước khi máu đổ vào tâm nhĩ phải.' }
];

const VELOCITY_AREA_DATA = [
  { name: 'ĐM chủ', fullName: 'Động mạch chủ', area: 4.5, velocity: 45, note: 'Tiết diện nhỏ nhất → Vận tốc máu nhanh nhất (~40-50 cm/s).' },
  { name: 'ĐM nhỏ', fullName: 'Động mạch nhỏ', area: 25, velocity: 20, note: 'Bắt đầu phân nhánh, tổng tiết diện tăng nên vận tốc giảm dần.' },
  { name: 'Tiểu ĐM', fullName: 'Tiểu động mạch', area: 140, velocity: 5, note: 'Phân nhánh nhiều, tổng tiết diện tăng mạnh.' },
  { name: 'Mao mạch', fullName: 'Hệ mao mạch', area: 4500, velocity: 0.05, note: 'Tổng tiết diện LỚN NHẤT (~4000-6000 cm²) → Vận tốc CHẬM NHẤT (~0.05 cm/s) để kịp trao đổi chất.' },
  { name: 'Tiểu TM', fullName: 'Tiểu tĩnh mạch', area: 250, velocity: 2, note: 'Các mao mạch gom lại, tổng tiết diện giảm → vận tốc bắt đầu tăng.' },
  { name: 'TM nhỏ', fullName: 'Tĩnh mạch nhỏ', area: 45, velocity: 10, note: 'Tiếp tục hợp lưu về các nhánh lớn hơn.' },
  { name: 'TM chủ', fullName: 'Tĩnh mạch chủ', area: 12, velocity: 22, note: 'Tổng tiết diện nhỏ lại → vận tốc tăng trở lại (~15-25 cm/s) đưa máu về tim.' }
];

// ============================================================================
// PHẦN 1: MÔ PHỎNG CẤU TẠO HỆ MẠCH
// ============================================================================

function VesselStructureCanvas({ vesselType, selectedLayer, backpressure, isPlaying }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let time = 0;

    // Tạo danh sách tế bào hồng cầu
    const rbcCount = vesselType === 'capillary' ? 7 : 26;
    const rbcs = Array.from({ length: rbcCount }, (_, i) => ({
      x: (i / rbcCount) * 800,
      yOffset: vesselType === 'capillary' ? 0 : (Math.random() - 0.5) * 0.72,
      speed: vesselType === 'artery' ? 3.8 : vesselType === 'vein' ? 1.8 : 1.1,
      size: vesselType === 'capillary' ? 14 : 9 + Math.random() * 3,
      angle: Math.random() * Math.PI
    }));

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      const W = rect.width;
      const H = rect.height;

      ctx.clearRect(0, 0, W, H);

      if (isPlaying) {
        time += 0.04;
      }

      const midY = H / 2;
      // Nhịp đập cho động mạch
      const pulse = vesselType === 'artery' ? Math.sin(time * 2.5) * 4.5 : 0;

      // Tính toán độ dày các lớp
      let lumenHalf = 46;
      let endoThick = 7;
      let muscleThick = 28;
      let connThick = 16;

      if (vesselType === 'artery') {
        lumenHalf = 38 + pulse;
        endoThick = 7;
        muscleThick = 34 - pulse * 0.3;
        connThick = 18;
      } else if (vesselType === 'vein') {
        lumenHalf = 58;
        endoThick = 7;
        muscleThick = 14;
        connThick = 14;
      } else {
        // Capillary
        lumenHalf = 22;
        endoThick = 11;
        muscleThick = 0;
        connThick = 0;
      }

      const highlightAlpha = (layerId) => {
        if (!selectedLayer) return 1;
        return selectedLayer === layerId ? 1 : 0.35;
      };

      // Vẽ nền lưới y sinh nhẹ
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 30) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 30) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // 1. Vẽ Lớp mô liên kết (ngoài cùng) - chỉ có ở ĐM và TM
      if (connThick > 0) {
        ctx.save();
        ctx.globalAlpha = highlightAlpha('connective');
        ctx.fillStyle = selectedLayer === 'connective' ? '#f59e0b' : '#fcd34d';
        const outerTop = midY - lumenHalf - endoThick - muscleThick - connThick;
        const outerBot = midY + lumenHalf + endoThick + muscleThick;
        ctx.fillRect(0, outerTop, W, connThick);
        ctx.fillRect(0, outerBot, W, connThick);
        // Sợi collagen nét đứt
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(0, outerTop + connThick / 2);
        ctx.lineTo(W, outerTop + connThick / 2);
        ctx.moveTo(0, outerBot + connThick / 2);
        ctx.lineTo(W, outerBot + connThick / 2);
        ctx.stroke();
        ctx.restore();
      }

      // 2. Vẽ Lớp cơ trơn & sợi đàn hồi (giữa)
      if (muscleThick > 0) {
        ctx.save();
        ctx.globalAlpha = highlightAlpha('muscle');
        ctx.fillStyle = selectedLayer === 'muscle' ? '#e11d48' : '#fda4af';
        const mTop = midY - lumenHalf - endoThick - muscleThick;
        const mBot = midY + lumenHalf + endoThick;
        ctx.fillRect(0, mTop, W, muscleThick);
        ctx.fillRect(0, mBot, W, muscleThick);

        // Vẽ vân cơ trơn
        ctx.strokeStyle = '#be123c';
        ctx.lineWidth = 1;
        for (let x = 10; x < W; x += 26) {
          ctx.beginPath();
          ctx.ellipse(x, mTop + muscleThick / 2, 10, muscleThick * 0.25, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(x, mBot + muscleThick / 2, 10, muscleThick * 0.25, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Vẽ Lòng mạch (Huyết tương)
      ctx.save();
      ctx.globalAlpha = highlightAlpha('lumen');
      const grad = ctx.createLinearGradient(0, midY - lumenHalf, 0, midY + lumenHalf);
      if (vesselType === 'artery') {
        grad.addColorStop(0, '#ffe4e6');
        grad.addColorStop(0.5, '#fecdd3');
        grad.addColorStop(1, '#ffe4e6');
      } else if (vesselType === 'vein') {
        grad.addColorStop(0, '#dbeafe');
        grad.addColorStop(0.5, '#bfdbfe');
        grad.addColorStop(1, '#dbeafe');
      } else {
        grad.addColorStop(0, '#ede9fe');
        grad.addColorStop(0.5, '#ddd6fe');
        grad.addColorStop(1, '#ede9fe');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, midY - lumenHalf, W, lumenHalf * 2);
      ctx.restore();

      // 4. Vẽ Lớp biểu mô (trong cùng)
      ctx.save();
      ctx.globalAlpha = highlightAlpha('endothelium');
      const eTop = midY - lumenHalf - endoThick;
      const eBot = midY + lumenHalf;

      if (vesselType === 'capillary') {
        // Mao mạch: 1 lớp tế bào biểu mô dẹt có khe hở
        const cellW = 58;
        const gap = 8;
        for (let x = 0; x < W; x += cellW + gap) {
          // Tế bào trên
          ctx.fillStyle = selectedLayer === 'endothelium' ? '#7c3aed' : '#a78bfa';
          ctx.beginPath();
          ctx.roundRect(x, eTop, cellW, endoThick, 4);
          ctx.fill();
          // Nhân tế bào
          ctx.fillStyle = '#4c1d95';
          ctx.beginPath();
          ctx.ellipse(x + cellW / 2, eTop + endoThick / 2, 7, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();

          // Tế bào dưới
          ctx.fillStyle = selectedLayer === 'endothelium' ? '#7c3aed' : '#a78bfa';
          ctx.beginPath();
          ctx.roundRect(x, eBot, cellW, endoThick, 4);
          ctx.fill();
          ctx.fillStyle = '#4c1d95';
          ctx.beginPath();
          ctx.ellipse(x + cellW / 2, eBot + endoThick / 2, 7, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();

          // Highlight khe hở nếu chọn pores
          if (selectedLayer === 'pores') {
            ctx.fillStyle = 'rgba(16, 185, 129, 0.7)';
            ctx.beginPath();
            ctx.arc(x + cellW + gap / 2, eTop + endoThick / 2, 5, 0, Math.PI * 2);
            ctx.arc(x + cellW + gap / 2, eBot + endoThick / 2, 5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else {
        ctx.fillStyle = selectedLayer === 'endothelium' ? '#0284c7' : '#fb7185';
        if (vesselType === 'vein') {
          ctx.fillStyle = selectedLayer === 'endothelium' ? '#0284c7' : '#60a5fa';
        }
        ctx.fillRect(0, eTop, W, endoThick);
        ctx.fillRect(0, eBot, W, endoThick);
      }
      ctx.restore();

      // 5. Tính trạng thái van tĩnh mạch
      // Nếu bật backpressure => van đóng chặt; ngược lại van mở nhịp nhàng theo chu kỳ
      const valveX = W * 0.52;
      let valveOpenAmount = 1; // 1 = mở, 0 = đóng
      if (vesselType === 'vein') {
        if (backpressure) {
          valveOpenAmount = 0.04;
        } else {
          // Nhịp mở/đóng tự nhiên: mở 70% thời gian, khép nhẹ 30%
          const cycle = (Math.sin(time * 1.4) + 1) / 2;
          valveOpenAmount = cycle > 0.25 ? 0.85 : 0.12;
        }
      }

      // 6. Vẽ và cập nhật tế bào hồng cầu
      rbcs.forEach((rbc) => {
        if (isPlaying) {
          if (vesselType === 'artery') {
            const boost = 1 + Math.max(0, Math.sin(time * 2.5)) * 0.9;
            rbc.x += rbc.speed * boost;
          } else if (vesselType === 'vein') {
            if (backpressure) {
              // Máu có xu hướng dội ngược về bên trái nhưng bị chặn ở van
              if (rbc.x > valveX + 18) {
                rbc.x -= 1.2;
                if (rbc.x < valveX + 20) rbc.x = valveX + 20 + Math.random() * 4;
              } else {
                rbc.x -= 0.4;
                if (rbc.x < -20) rbc.x = valveX - 30;
              }
            } else {
              const flowSpeed = valveOpenAmount > 0.3 ? rbc.speed : 0.25;
              rbc.x += flowSpeed;
            }
          } else {
            // Capillary
            rbc.x += rbc.speed;
          }

          if (rbc.x > W + 25) rbc.x = -25;
          if (rbc.x < -30) rbc.x = W + 20;
        }

        const ry = midY + rbc.yOffset * (lumenHalf - 10);
        ctx.save();
        ctx.translate(rbc.x, ry);
        ctx.fillStyle = vesselType === 'vein' ? '#3b82f6' : vesselType === 'capillary' ? '#dc2626' : '#e11d48';
        ctx.beginPath();
        ctx.ellipse(0, 0, rbc.size, rbc.size * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        // Lõm giữa hồng cầu
        ctx.fillStyle = vesselType === 'vein' ? '#1d4ed8' : '#9f1239';
        ctx.beginPath();
        ctx.ellipse(0, 0, rbc.size * 0.45, rbc.size * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 7. Vẽ Van tĩnh mạch (nếu là tĩnh mạch)
      if (vesselType === 'vein') {
        ctx.save();
        ctx.globalAlpha = highlightAlpha('valve');
        const tipX = valveX + 38;
        const gapFromCenter = valveOpenAmount * (lumenHalf - 12);

        ctx.strokeStyle = selectedLayer === 'valve' ? '#1d4ed8' : '#2563eb';
        ctx.fillStyle = selectedLayer === 'valve' ? '#60a5fa' : '#93c5fd';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';

        // Cánh van trên
        ctx.beginPath();
        ctx.moveTo(valveX - 18, midY - lumenHalf);
        ctx.quadraticCurveTo(valveX + 10, midY - lumenHalf + 18, tipX, midY - gapFromCenter);
        ctx.stroke();

        // Cánh van dưới
        ctx.beginPath();
        ctx.moveTo(valveX - 18, midY + lumenHalf);
        ctx.quadraticCurveTo(valveX + 10, midY + lumenHalf - 18, tipX, midY + gapFromCenter);
        ctx.stroke();

        // Chú thích trạng thái van
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillStyle = backpressure ? '#dc2626' : '#1d4ed8';
        ctx.textAlign = 'center';
        ctx.fillText(
          backpressure ? 'VAN ĐÓNG CHẶT (Ngăn chảy ngược)' : valveOpenAmount > 0.3 ? 'VAN MỞ (Máu về tim →)' : 'VAN KHÉP',
          valveX + 12,
          midY - lumenHalf - endoThick - muscleThick - connThick - 12
        );
        ctx.restore();
      }

      // Mũi tên chỉ chiều máu chảy
      ctx.save();
      ctx.fillStyle = '#475569';
      ctx.font = '600 12px Inter, sans-serif';
      ctx.textAlign = 'left';
      const dirText =
        vesselType === 'artery'
          ? 'Chiều máu chảy: Từ tim → Cơ quan (Áp lực cao)'
          : vesselType === 'vein'
          ? backpressure
            ? 'Thử nghiệm áp lực ngược: Van đóng chặn dòng máu'
            : 'Chiều máu chảy: Từ cơ quan → Về tim (1 chiều)'
          : 'Chiều máu chảy: Tiểu ĐM → Tiểu TM (Hồng cầu đi hàng một)';
      ctx.fillText(dirText, 16, H - 14);
      ctx.restore();

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [vesselType, selectedLayer, backpressure, isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-72 sm:h-80 rounded-xl border border-slate-200 bg-white shadow-inner"
    />
  );
}

function StructureSection() {
  const [activeVessel, setActiveVessel] = useState('artery');
  const [selectedLayer, setSelectedLayer] = useState(null);
  const [backpressure, setBackpressure] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);

  const vessel = VESSEL_DATA[activeVessel];

  const handleSelectVessel = (type) => {
    setActiveVessel(type);
    setSelectedLayer(null);
    if (type !== 'vein') setBackpressure(false);
  };

  return (
    <div className="space-y-6">
      {/* Bộ chọn 3 loại mạch */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {Object.values(VESSEL_DATA).map((v) => {
          const isActive = activeVessel === v.id;
          return (
            <button
              key={v.id}
              onClick={() => handleSelectVessel(v.id)}
              className={`p-4 rounded-xl border-2 text-left transition-all flex items-start gap-3 ${
                isActive
                  ? `${v.bgLight} ${v.borderLight} shadow-md ring-2 ring-offset-1 ring-slate-200`
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-white font-bold shadow-sm"
                style={{ backgroundColor: v.color }}
              >
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-base">{v.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{v.summary}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Khu vực mô phỏng chính */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cột trái: Canvas mô phỏng */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <span className={`text-xs font-bold uppercase tracking-wider ${vessel.textAccent}`}>
                Mô hình cắt dọc trực quan
              </span>
              <h2 className="text-xl font-bold text-slate-800">{vessel.name} ({vessel.enName})</h2>
            </div>

            <div className="flex items-center gap-2">
              {activeVessel === 'vein' && (
                <button
                  onClick={() => setBackpressure(!backpressure)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    backpressure
                      ? 'bg-red-600 text-white shadow-sm'
                      : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" />
                  {backpressure ? 'Đang tạo áp lực ngược' : 'Mô phỏng áp lực ngược'}
                </button>
              )}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? 'Tạm dừng' : 'Tiếp tục'}
              </button>
            </div>
          </div>

          <VesselStructureCanvas
            vesselType={activeVessel}
            selectedLayer={selectedLayer}
            backpressure={backpressure}
            isPlaying={isPlaying}
          />

          {/* Chú thích màu sắc nhanh */}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <span className="font-semibold text-slate-700">Chú thích màu:</span>
            {activeVessel !== 'capillary' && (
              <>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-amber-300 border border-amber-600 inline-block" /> Mô liên kết
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-rose-300 border border-rose-600 inline-block" /> Cơ trơn
                </span>
              </>
            )}
            <span className="flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded-sm inline-block"
                style={{
                  backgroundColor:
                    activeVessel === 'artery' ? '#fb7185' : activeVessel === 'vein' ? '#60a5fa' : '#a78bfa'
                }}
              />
              Biểu mô
            </span>
            {activeVessel === 'vein' && (
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> Van tĩnh mạch
              </span>
            )}
          </div>
        </div>

        {/* Cột phải: Chi tiết các lớp cấu tạo */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Info className="w-4 h-4 text-sky-600" />
              Chi tiết cấu tạo (Bấm để làm nổi bật)
            </h3>
            {selectedLayer && (
              <button
                onClick={() => setSelectedLayer(null)}
                className="text-xs text-sky-600 hover:underline font-medium"
              >
                Xem tất cả
              </button>
            )}
          </div>

          <div className="space-y-3">
            {vessel.layers.map((layer) => {
              const isSelected = selectedLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  onClick={() => setSelectedLayer(isSelected ? null : layer.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-sky-50 border-sky-400 shadow-sm'
                      : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-bold text-sm ${isSelected ? 'text-sky-800' : 'text-slate-800'}`}>
                      {layer.name}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-500">
                      {isSelected ? 'Đang chọn' : 'Nhấn xem'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{layer.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PHẦN 2: HUYẾT ÁP & VẬN TỐC MÁU
// ============================================================================

function PulseWaveCanvas({ bpm, systolic, diastolic }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let offset = 0;

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      const W = rect.width;
      const H = rect.height;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);

      // Lưới màn hình monitor y tế
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.5)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Vẽ sóng huyết áp động mạch (arterial pulse wave)
      const speed = (bpm / 60) * 2.2;
      offset += speed;

      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.5;
      ctx.beginPath();

      const wavePeriod = Math.max(60, 140 - (bpm - 50) * 0.6);
      for (let x = 0; x < W; x++) {
        const phase = ((x + offset) % wavePeriod) / wavePeriod;
        // Dạng sóng tâm thu + khuyết dicrotic + tâm trương
        let norm = 0;
        if (phase < 0.2) {
          norm = Math.sin((phase / 0.2) * (Math.PI / 2));
        } else if (phase < 0.4) {
          norm = 1 - 0.45 * ((phase - 0.2) / 0.2);
        } else if (phase < 0.5) {
          norm = 0.55 + 0.12 * Math.sin(((phase - 0.4) / 0.1) * Math.PI);
        } else {
          norm = 0.55 * (1 - (phase - 0.5) / 0.5);
        }

        const pressure = diastolic + norm * (systolic - diastolic);
        // Map pressure (60..170) to canvas Y
        const y = H - 14 - ((pressure - 60) / 115) * (H - 28);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [bpm, systolic, diastolic]);

  return <canvas ref={canvasRef} className="w-full h-28 rounded-xl border border-slate-700" />;
}

function NetworkFlowCanvas({ isPlaying, speedMult }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    // 7 nhánh mao mạch song song
    const branches = [-72, -48, -24, 0, 24, 48, 72];

    const particles = Array.from({ length: 55 }, (_, i) => ({
      progress: Math.random(), // 0 -> 1 dọc chiều ngang
      branchIdx: i % branches.length,
      jitter: (Math.random() - 0.5) * 14
    }));

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      const W = rect.width;
      const H = rect.height;
      const midY = H / 2;

      ctx.clearRect(0, 0, W, H);

      // Các mốc X:
      // 0 -> 0.22: Động mạch lớn
      // 0.22 -> 0.34: Phân nhánh tiểu ĐM
      // 0.34 -> 0.66: Mạng lưới mao mạch
      // 0.66 -> 0.78: Hợp lưu tiểu TM
      // 0.78 -> 1.0: Tĩnh mạch lớn
      const x1 = W * 0.22;
      const x2 = W * 0.34;
      const x3 = W * 0.66;
      const x4 = W * 0.78;

      // Vẽ nền ống mạch
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Động mạch lớn
      ctx.strokeStyle = '#fecdd3';
      ctx.lineWidth = 34;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(x1, midY);
      ctx.stroke();

      // Tĩnh mạch lớn
      ctx.strokeStyle = '#bfdbfe';
      ctx.lineWidth = 38;
      ctx.beginPath();
      ctx.moveTo(x4, midY);
      ctx.lineTo(W, midY);
      ctx.stroke();

      // Các nhánh mao mạch
      branches.forEach((by) => {
        const grad = ctx.createLinearGradient(x1, midY, x4, midY);
        grad.addColorStop(0, '#fda4af');
        grad.addColorStop(0.5, '#ddd6fe');
        grad.addColorStop(1, '#93c5fd');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(x1, midY);
        ctx.bezierCurveTo(x1 + 30, midY, x2 - 20, midY + by, x2, midY + by);
        ctx.lineTo(x3, midY + by);
        ctx.bezierCurveTo(x3 + 20, midY + by, x4 - 30, midY, x4, midY);
        ctx.stroke();
      });

      // Cập nhật và vẽ hồng cầu
      particles.forEach((p) => {
        // Vận tốc thay đổi theo đoạn mạch (nghịch biến với tổng tiết diện)
        let v = 0.0055; // Động mạch: rất nhanh
        if (p.progress > 0.22 && p.progress <= 0.34) v = 0.0028;
        else if (p.progress > 0.34 && p.progress <= 0.66) v = 0.0008; // Mao mạch: cực chậm!
        else if (p.progress > 0.66 && p.progress <= 0.78) v = 0.0022;
        else if (p.progress > 0.78) v = 0.0038; // Tĩnh mạch: tăng tốc lại

        if (isPlaying) {
          p.progress += v * speedMult;
          if (p.progress > 1) {
            p.progress = 0;
            p.branchIdx = Math.floor(Math.random() * branches.length);
          }
        }

        const px = p.progress * W;
        const targetY = midY + branches[p.branchIdx];
        let py = midY;

        if (p.progress <= 0.22) {
          py = midY + p.jitter * 0.7;
        } else if (p.progress <= 0.34) {
          const t = (p.progress - 0.22) / 0.12;
          py = midY + (targetY - midY) * t;
        } else if (p.progress <= 0.66) {
          py = targetY;
        } else if (p.progress <= 0.78) {
          const t = (p.progress - 0.66) / 0.12;
          py = targetY + (midY - targetY) * t;
        } else {
          py = midY + p.jitter * 0.8;
        }

        // Màu chuyển từ đỏ tươi -> tím -> xanh dương
        let color = '#e11d48';
        if (p.progress > 0.45 && p.progress <= 0.65) color = '#7c3aed';
        else if (p.progress > 0.65) color = '#2563eb';

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(px, py, 5.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Nhãn vùng
      ctx.font = 'bold 12px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#be123c';
      ctx.fillText('Động mạch (Nhanh)', W * 0.11, 22);
      ctx.fillStyle = '#6d28d9';
      ctx.fillText('Mạng lưới Mao mạch (Rất chậm)', W * 0.5, 22);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillText('Tĩnh mạch (Tăng tốc lại)', W * 0.89, 22);

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, speedMult]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-56 rounded-xl border border-slate-200 bg-slate-50/50"
    />
  );
}

function PressureVelocitySection() {
  const [bpm, setBpm] = useState(72);
  const [isSystole, setIsSystole] = useState(true);
  const [flowPlaying, setFlowPlaying] = useState(true);
  const [flowSpeed, setFlowSpeed] = useState(1);

  // Tính huyết áp thực tế theo nhịp tim
  const systolic = Math.round(115 + (bpm - 72) * 0.55);
  const diastolic = Math.round(79 + (bpm - 72) * 0.14);

  // Hiệu ứng tim co / tim dãn theo đúng BPM
  useEffect(() => {
    const intervalMs = (60 / bpm) * 1000;
    const timer = setInterval(() => {
      setIsSystole(true);
      setTimeout(() => setIsSystole(false), intervalMs * 0.35);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [bpm]);

  // Dữ liệu huyết áp cập nhật theo nhịp tim
  const dynamicPressureData = useMemo(() => {
    const scaleSys = systolic / 120;
    const scaleDia = diastolic / 80;
    return PRESSURE_SEGMENTS.map((seg, idx) => ({
      ...seg,
      systolic: idx < 3 ? Math.round(seg.systolic * scaleSys) : seg.systolic,
      diastolic: idx < 3 ? Math.round(seg.diastolic * scaleDia) : seg.diastolic
    }));
  }, [systolic, diastolic]);

  return (
    <div className="space-y-8">
      {/* PHẦN A: HUYẾT ÁP */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">Phần A • Huyết áp</span>
            <h2 className="text-xl font-bold text-slate-800">Nhịp tim & Sự biến đổi huyết áp trong hệ mạch</h2>
          </div>

          {/* Nút chế độ nhanh */}
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Nghỉ ngơi (72)', val: 72 },
              { label: 'Vận động nhẹ (105)', val: 105 },
              { label: 'Vận động mạnh (135)', val: 135 }
            ].map((preset) => (
              <button
                key={preset.val}
                onClick={() => setBpm(preset.val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  Math.abs(bpm - preset.val) <= 3
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Cột trái: Monitor nhịp tim & huyết áp */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-150 ${
                      isSystole ? 'scale-110 bg-rose-600' : 'scale-95 bg-rose-900/60'
                    }`}
                  >
                    <Heart className="w-7 h-7 text-white fill-white" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-400">Trạng thái tim</div>
                    <div className={`font-bold text-sm ${isSystole ? 'text-rose-400' : 'text-sky-400'}`}>
                      {isSystole ? 'TIM CO (Tâm thu)' : 'TIM DÃN (Tâm trương)'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-emerald-400">{bpm}</div>
                  <div className="text-[11px] text-slate-400">nhịp/phút</div>
                </div>
              </div>

              {/* Chỉ số Huyết áp */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800/90 p-3 rounded-xl border border-slate-700">
                  <div className="text-[11px] text-slate-400">Huyết áp tâm thu</div>
                  <div className="text-2xl font-extrabold text-rose-400 mt-0.5">
                    {systolic} <span className="text-xs font-normal text-slate-400">mmHg</span>
                  </div>
                </div>
                <div className="bg-slate-800/90 p-3 rounded-xl border border-slate-700">
                  <div className="text-[11px] text-slate-400">Huyết áp tâm trương</div>
                  <div className="text-2xl font-extrabold text-sky-400 mt-0.5">
                    {diastolic} <span className="text-xs font-normal text-slate-400">mmHg</span>
                  </div>
                </div>
              </div>

              {/* Sóng huyết áp */}
              <PulseWaveCanvas bpm={bpm} systolic={systolic} diastolic={diastolic} />
            </div>

            {/* Thanh trượt điều chỉnh nhịp tim */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
                <span>Điều chỉnh nhịp tim</span>
                <span className="text-rose-600">{bpm} nhịp/phút</span>
              </div>
              <input
                type="range"
                min="50"
                max="140"
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                <span>50 (Chậm)</span>
                <span>72 (Bình thường)</span>
                <span>140 (Nhanh)</span>
              </div>
            </div>
          </div>

          {/* Cột phải: Biểu đồ giảm dần huyết áp */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-slate-800 text-sm mb-1">
                Biểu đồ giảm dần huyết áp dọc theo hệ mạch (mmHg)
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Di chuột vào từng đoạn mạch để xem chỉ số huyết áp và nguyên nhân giảm áp lực (do ma sát với thành mạch và ma sát giữa các phân tử máu).
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dynamicPressureData} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="sysGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#e11d48" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#e11d48" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="diaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284c7" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                    <YAxis domain={[0, 165]} tick={{ fontSize: 11, fill: '#475569' }} unit=" mmHg" width={68} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div className="bg-white p-3 rounded-xl shadow-lg border border-slate-200 max-w-xs text-xs">
                            <div className="font-bold text-slate-800 mb-1">{d.fullName}</div>
                            <div className="flex gap-3 mb-1.5">
                              <span className="text-rose-600 font-semibold">Tâm thu: {d.systolic} mmHg</span>
                              <span className="text-sky-600 font-semibold">Tâm trương: {d.diastolic} mmHg</span>
                            </div>
                            <p className="text-slate-600 leading-relaxed">{d.reason}</p>
                          </div>
                        );
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Area
                      type="monotone"
                      dataKey="systolic"
                      name="Huyết áp tâm thu"
                      stroke="#e11d48"
                      strokeWidth={2.5}
                      fill="url(#sysGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="diastolic"
                      name="Huyết áp tâm trương"
                      stroke="#0284c7"
                      strokeWidth={2}
                      fill="url(#diaGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-4 bg-rose-50 border border-rose-100 rounded-xl p-3 text-xs text-rose-900">
              <strong>Quy luật:</strong> Huyết áp giảm dần từ <em>Động mạch → Tiểu động mạch → Mao mạch → Tiểu tĩnh mạch → Tĩnh mạch</em> do sự tiêu hao năng lượng để thắng lực ma sát.
            </div>
          </div>
        </div>
      </div>

      {/* PHẦN B: VẬN TỐC MÁU & TỔNG TIẾT DIỆN */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-6">
        <div className="border-b border-slate-100 pb-4 space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
            Phần B • Vận tốc máu & Tổng tiết diện
          </span>
          <h2 className="text-xl font-bold text-slate-800">Mối quan hệ nghịch biến giữa Tổng tiết diện và Vận tốc máu</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            <strong>Khái niệm:</strong> Vận tốc máu là <strong>tốc độ máu chảy trong một giây</strong>. Vận tốc máu trong hệ mạch có thể thay đổi và biến động theo tổng tiết diện mạch máu: <strong>cao nhất ở động mạch</strong>, <strong>thấp nhất ở mao mạch</strong>, rồi <strong>tăng dần trở lại ở tĩnh mạch</strong>.
          </p>
        </div>

        {/* Biểu đồ kép */}
        <div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={VELOCITY_AREA_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis
                  yAxisId="left"
                  orientation="left"
                  stroke="#7c3aed"
                  tick={{ fontSize: 11 }}
                  label={{ value: 'Tổng tiết diện (cm²)', angle: -90, position: 'insideLeft', style: { fontSize: 11, fill: '#7c3aed' } }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  stroke="#e11d48"
                  tick={{ fontSize: 11 }}
                  label={{ value: 'Vận tốc (cm/s)', angle: 90, position: 'insideRight', style: { fontSize: 11, fill: '#e11d48' } }}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || !payload.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="bg-white p-3 rounded-xl shadow-lg border border-slate-200 max-w-xs text-xs">
                        <div className="font-bold text-slate-800 mb-1">{d.fullName}</div>
                        <div className="text-violet-700 font-semibold">Tổng tiết diện: {d.area.toLocaleString()} cm²</div>
                        <div className="text-rose-600 font-semibold mb-1.5">Vận tốc máu: {d.velocity} cm/giây</div>
                        <p className="text-slate-600">{d.note}</p>
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar yAxisId="left" dataKey="area" name="Tổng tiết diện (cm²)" fill="#a78bfa" radius={[6, 6, 0, 0]} barSize={32} />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="velocity"
                  name="Vận tốc máu (cm/s)"
                  stroke="#e11d48"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#e11d48' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mô phỏng dòng chảy Canvas */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">Mô phỏng trực quan tốc độ hồng cầu qua hệ mạch</h3>
              <p className="text-xs text-slate-500">
                Quan sát hồng cầu chạy rất nhanh ở động mạch, chậm lại rõ rệt khi tỏa vào mạng lưới mao mạch, rồi tăng tốc trở lại ở tĩnh mạch.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-slate-100 rounded-lg p-1 text-xs">
                {[0.5, 1, 2].map((sp) => (
                  <button
                    key={sp}
                    onClick={() => setFlowSpeed(sp)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                      flowSpeed === sp ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {sp}x
                  </button>
                ))}
              </div>
              <button
                onClick={() => setFlowPlaying(!flowPlaying)}
                className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                {flowPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {flowPlaying ? 'Tạm dừng' : 'Tiếp tục'}
              </button>
            </div>
          </div>

          <NetworkFlowCanvas isPlaying={flowPlaying} speedMult={flowSpeed} />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PHẦN 3: MÔ PHỎNG TRAO ĐỔI CHẤT TẠI MAO MẠCH
// ============================================================================

function CapillaryExchangeCanvas({ isPlaying, showLabels, filter }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    // Hồng cầu đi hàng một
    const rbcs = Array.from({ length: 8 }, (_, i) => ({
      x: i * 115
    }));

    // Các phân tử trao đổi chất
    // type: 'o2' | 'nutrient' | 'co2' | 'waste'
    const molecules = Array.from({ length: 44 }, (_, i) => {
      const types = ['o2', 'nutrient', 'co2', 'waste'];
      const type = types[i % 4];
      const isOutward = type === 'o2' || type === 'nutrient';
      const dir = Math.random() > 0.5 ? -1 : 1; // -1 lên tế bào trên, +1 xuống tế bào dưới
      return {
        type,
        isOutward,
        dir,
        x: 60 + Math.random() * 680,
        progress: Math.random(), // 0..1
        speed: 0.004 + Math.random() * 0.004
      };
    });

    const render = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      const W = rect.width;
      const H = rect.height;
      const midY = H / 2;

      ctx.clearRect(0, 0, W, H);

      // 1. Nền Dịch mô (Interstitial Fluid)
      ctx.fillStyle = '#fefce8';
      ctx.fillRect(0, 0, W, H);

      // 2. Vẽ các Tế bào cơ thể ở phía trên và phía dưới
      const cellCount = Math.max(4, Math.floor(W / 145));
      const cellW = W / cellCount;
      const drawBodyCells = (yCenter) => {
        for (let i = 0; i < cellCount; i++) {
          const cx = i * cellW + cellW / 2;
          ctx.fillStyle = '#fed7aa';
          ctx.strokeStyle = '#ea580c';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(i * cellW + 10, yCenter - 32, cellW - 20, 64, 22);
          ctx.fill();
          ctx.stroke();

          // Nhân tế bào
          ctx.fillStyle = '#c2410c';
          ctx.beginPath();
          ctx.ellipse(cx, yCenter, 16, 11, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      drawBodyCells(44);
      drawBodyCells(H - 44);

      // 3. Lòng mao mạch (Gradient từ đỏ tươi ĐM -> xanh tím TM)
      const capHalf = 34;
      const bloodGrad = ctx.createLinearGradient(0, midY, W, midY);
      bloodGrad.addColorStop(0, '#fecdd3');
      bloodGrad.addColorStop(0.5, '#e9d5ff');
      bloodGrad.addColorStop(1, '#bfdbfe');
      ctx.fillStyle = bloodGrad;
      ctx.fillRect(0, midY - capHalf, W, capHalf * 2);

      // 4. Thành mao mạch (1 lớp tế bào biểu mô dẹt có khe hở)
      const endoH = 12;
      const segW = 68;
      const gapW = 14;
      for (let x = 0; x < W; x += segW + gapW) {
        // Thành trên
        ctx.fillStyle = '#a78bfa';
        ctx.strokeStyle = '#6d28d9';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x, midY - capHalf - endoH, segW, endoH, 5);
        ctx.fill();
        ctx.stroke();
        // Nhân dẹt
        ctx.fillStyle = '#4c1d95';
        ctx.beginPath();
        ctx.ellipse(x + segW / 2, midY - capHalf - endoH / 2, 8, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Thành dưới
        ctx.fillStyle = '#a78bfa';
        ctx.beginPath();
        ctx.roundRect(x, midY + capHalf, segW, endoH, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#4c1d95';
        ctx.beginPath();
        ctx.ellipse(x + segW / 2, midY + capHalf + endoH / 2, 8, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Vẽ Hồng cầu di chuyển chậm trong mao mạch
      rbcs.forEach((rbc) => {
        if (isPlaying) {
          rbc.x += 0.85;
          if (rbc.x > W + 30) rbc.x = -30;
        }
        // Đổi màu hồng cầu dần từ đỏ tươi sang đỏ thẫm/tím khi nhả O2
        const ratio = Math.max(0, Math.min(1, rbc.x / W));
        const r = Math.round(225 - ratio * 130);
        const g = Math.round(29 + ratio * 25);
        const b = Math.round(72 + ratio * 145);

        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.beginPath();
        ctx.ellipse(rbc.x, midY, 20, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.beginPath();
        ctx.ellipse(rbc.x, midY, 9, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // 6. Vẽ các hạt phân tử khuếch tán
      const maxDist = midY - 46;
      molecules.forEach((m) => {
        if (isPlaying) {
          m.progress += m.speed;
          if (m.progress > 1) {
            m.progress = 0;
            // Căn vị trí x gần các khe hở
            const slot = Math.floor(Math.random() * Math.max(1, Math.floor(W / (segW + gapW))));
            m.x = slot * (segW + gapW) + segW + gapW / 2 + (Math.random() - 0.5) * 10;
          }
        }

        // Lọc hiển thị
        if (filter === 'in' && !m.isOutward) return;
        if (filter === 'out' && m.isOutward) return;

        // Vị trí Y:
        // Outward (O2, Dinh dưỡng): từ lòng mạch (0) -> tế bào (maxDist)
        // Inward (CO2, Bài tiết): từ tế bào (maxDist) -> lòng mạch (0)
        const dist = m.isOutward ? m.progress * maxDist : (1 - m.progress) * maxDist;
        const my = midY + m.dir * dist;

        ctx.save();
        if (m.type === 'o2') {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(m.x, my, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 7px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('O₂', m.x, my + 2.5);
        } else if (m.type === 'nutrient') {
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.roundRect(m.x - 5, my - 5, 10, 10, 2);
          ctx.fill();
        } else if (m.type === 'co2') {
          ctx.fillStyle = '#3b82f6';
          ctx.beginPath();
          ctx.arc(m.x, my, 5.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#9333ea';
          ctx.beginPath();
          ctx.moveTo(m.x, my - 5.5);
          ctx.lineTo(m.x + 5.5, my + 4.5);
          ctx.lineTo(m.x - 5.5, my + 4.5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      });

      // 7. Nhãn chú thích trực quan
      if (showLabels) {
        const drawBadge = (text, x, y, bg, color) => {
          ctx.font = 'bold 11px Inter, sans-serif';
          const tw = ctx.measureText(text).width + 14;
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.roundRect(x - tw / 2, y - 10, tw, 20, 6);
          ctx.fill();
          ctx.fillStyle = color;
          ctx.textAlign = 'center';
          ctx.fillText(text, x, y + 4);
        };

        drawBadge('Tế bào cơ thể', W * 0.18, 44, 'rgba(255,255,255,0.92)', '#9a3412');
        drawBadge('Dịch mô (Môi trường trung gian)', W * 0.5, midY - capHalf - endoH - 18, 'rgba(254,249,195,0.95)', '#854d0e');
        drawBadge('Thành mao mạch (1 lớp biểu mô có khe hở)', W * 0.5, midY + capHalf + endoH + 18, 'rgba(237,233,254,0.95)', '#5b21b6');
        drawBadge('Đầu Động mạch (Giàu O₂)', 88, midY, 'rgba(255,228,230,0.92)', '#be123c');
        drawBadge('Đầu Tĩnh mạch (Giàu CO₂)', W - 92, midY, 'rgba(219,234,254,0.92)', '#1d4ed8');
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, showLabels, filter]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-96 rounded-2xl border border-slate-200 shadow-inner"
    />
  );
}

function CapillaryExchangeSection() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'in' | 'out'

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              Cận cảnh vi mô
            </span>
            <h2 className="text-xl font-bold text-slate-800">Trao đổi chất giữa Máu, Dịch mô và Tế bào cơ thể</h2>
          </div>

          {/* Bảng điều khiển */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'Tạm dừng' : 'Tiếp tục'}
            </button>
            <button
              onClick={() => setShowLabels(!showLabels)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                showLabels
                  ? 'bg-sky-50 border-sky-200 text-sky-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {showLabels ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              {showLabels ? 'Ẩn nhãn' : 'Hiện nhãn'}
            </button>
          </div>
        </div>

        {/* Bộ lọc phân tử */}
        <div className="flex flex-wrap items-center gap-2 mb-4 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
          <span className="text-xs font-semibold text-slate-600 px-2">Lọc quá trình:</span>
          {[
            { id: 'all', label: 'Xem cả hai chiều' },
            { id: 'in', label: 'Chỉ O₂ & Chất dinh dưỡng (Máu → Tế bào)' },
            { id: 'out', label: 'Chỉ CO₂ & Bài tiết (Tế bào → Máu)' }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === f.id
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <CapillaryExchangeCanvas isPlaying={isPlaying} showLabels={showLabels} filter={filter} />

        {/* Đặc điểm cấu tạo & Diện tích trao đổi của mao mạch */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-violet-50 border border-violet-100 text-violet-900">
            <div className="font-bold mb-0.5">Kích thước mao mạch</div>
            <div>Đường kính <strong>5 – 10 µm</strong> (tài liệu ảnh: 5 – 10 m), dài <strong>0,4 – 0,2 mm</strong>.</div>
          </div>
          <div className="p-3 rounded-xl bg-sky-50 border border-sky-100 text-sky-900">
            <div className="font-bold mb-0.5">Cấu tạo thành mạch</div>
            <div>Thành gồm <strong>1 lớp tế bào biểu mô dẹt</strong>, có các lỗ nhỏ cho phép chất đi qua.</div>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-900">
            <div className="font-bold mb-0.5">Số lượng & Diện tích trao đổi</div>
            <div>Số lượng lớn, tạo diện tích trao đổi chất giữa máu và tế bào lớn (<strong>500 – 700 m²</strong>).</div>
          </div>
        </div>

        {/* Chú giải hạt phân tử */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-100 flex items-center gap-3">
            <span className="w-4 h-4 rounded-full bg-red-500 shrink-0" />
            <div className="text-xs">
              <div className="font-bold text-rose-900">Khí O₂</div>
              <div className="text-rose-700">Máu → Dịch mô → Tế bào</div>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center gap-3">
            <span className="w-4 h-4 rounded-sm bg-emerald-500 shrink-0" />
            <div className="text-xs">
              <div className="font-bold text-emerald-900">Chất dinh dưỡng</div>
              <div className="text-emerald-700">Glucose, axit amin vào tế bào</div>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 flex items-center gap-3">
            <span className="w-4 h-4 rounded-full bg-blue-500 shrink-0" />
            <div className="text-xs">
              <div className="font-bold text-blue-900">Khí CO₂</div>
              <div className="text-blue-700">Tế bào → Dịch mô → Máu</div>
            </div>
          </div>
          <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 flex items-center gap-3">
            <span className="w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[12px] border-b-purple-600 shrink-0" />
            <div className="text-xs">
              <div className="font-bold text-purple-900">Sản phẩm bài tiết</div>
              <div className="text-purple-700">Urê, chất thải vào tĩnh mạch</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PHẦN 4: TÓM TẮT KIẾN THỨC
// ============================================================================

function SummarySection() {
  return (
    <div className="space-y-6">
      {/* Bảng so sánh */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="text-xl font-bold text-slate-800">Bảng so sánh 3 loại mạch máu</h2>
          <p className="text-xs text-slate-500 mt-1">
            Tổng hợp đặc điểm cấu tạo thích nghi với chức năng của Động mạch, Tĩnh mạch và Mao mạch.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-700 text-xs uppercase">
              <tr>
                <th className="px-5 py-3.5 font-bold">Đặc điểm</th>
                <th className="px-5 py-3.5 font-bold text-rose-600">Động mạch</th>
                <th className="px-5 py-3.5 font-bold text-blue-600">Tĩnh mạch</th>
                <th className="px-5 py-3.5 font-bold text-violet-600">Mao mạch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs sm:text-sm">
              <tr className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-semibold text-slate-900">Cấu tạo thành mạch</td>
                <td className="px-5 py-3.5">3 lớp (biểu mô, cơ trơn, mô liên kết; cơ trơn &amp; sợi đàn hồi dày)</td>
                <td className="px-5 py-3.5">3 lớp (biểu mô, cơ trơn, mô liên kết; cơ trơn mỏng hơn ĐM)</td>
                <td className="px-5 py-3.5">1 lớp tế bào biểu mô dẹt có các lỗ nhỏ</td>
              </tr>
              <tr className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-semibold text-slate-900">Đường kính lòng mạch</td>
                <td className="px-5 py-3.5">Hẹp hơn tĩnh mạch cùng cỡ</td>
                <td className="px-5 py-3.5">Rộng nhất</td>
                <td className="px-5 py-3.5">Đường kính 5–10 µm, dài 0,4–0,2 mm</td>
              </tr>
              <tr className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-semibold text-slate-900">Van mạch máu</td>
                <td className="px-5 py-3.5">Không có (trừ van tổ chim ở gốc ĐM)</td>
                <td className="px-5 py-3.5">Tĩnh mạch lớn ở chân có van cho máu đi 1 chiều về tim</td>
                <td className="px-5 py-3.5">Không có</td>
              </tr>
              <tr className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-semibold text-slate-900">Chiều máu chảy</td>
                <td className="px-5 py-3.5">Từ tim → Các cơ quan</td>
                <td className="px-5 py-3.5">Từ các cơ quan → Về tim</td>
                <td className="px-5 py-3.5">Nối ĐM nhỏ nhất với TM nhỏ nhất</td>
              </tr>
              <tr className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-semibold text-slate-900">Huyết áp</td>
                <td className="px-5 py-3.5">Cao nhất (~110–120 / 79–80 mmHg)</td>
                <td className="px-5 py-3.5">Rất thấp (giảm về gần 0 ở TM chủ)</td>
                <td className="px-5 py-3.5">Thấp (~15–35 mmHg)</td>
              </tr>
              <tr className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 font-semibold text-slate-900">Vận tốc máu</td>
                <td className="px-5 py-3.5">Nhanh nhất (~40–50 cm/s)</td>
                <td className="px-5 py-3.5">Trung bình (~15–25 cm/s)</td>
                <td className="px-5 py-3.5">Chậm nhất (~0.05 cm/s)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Ghi nhớ cốt lõi */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center mb-3">
            <Gauge className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-800 mb-1.5">Quy luật Huyết áp</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Huyết áp là áp lực của máu tác dụng lên thành mạch. Càng xa tim, huyết áp càng giảm dần do ma sát giữa máu với thành mạch và ma sát giữa các phân tử máu với nhau.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-9 h-9 rounded-lg bg-violet-100 text-violet-600 flex items-center justify-center mb-3">
            <Activity className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-800 mb-1.5">Vận tốc & Tổng tiết diện</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Vận tốc máu tỉ lệ nghịch với tổng tiết diện của mạch. Mao mạch có số lượng cực lớn nên tổng tiết diện lớn nhất → máu chảy chậm nhất, đảm bảo đủ thời gian trao đổi chất.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mb-3">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-800 mb-1.5">Trao đổi chất tại Mao mạch</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Nhờ số lượng lớn tạo diện tích trao đổi chất <strong>500 – 700 m²</strong> và thành mỏng chỉ gồm 1 lớp tế bào biểu mô dẹt có lỗ nhỏ, chất dinh dưỡng và O₂ đi từ máu qua dịch mô vào tế bào, còn sản phẩm bài tiết đi ngược lại vào máu.
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT CHÍNH (APP)
// ============================================================================

export default function App() {
  const [activeTab, setActiveTab] = useState('structure');

  const navItems = [
    { id: 'structure', label: '1. Cấu tạo hệ mạch', icon: Layers },
    { id: 'hemodynamics', label: '2. Huyết áp & Vận tốc', icon: Activity },
    { id: 'exchange', label: '3. Trao đổi chất', icon: Droplets },
    { id: 'summary', label: '4. Tóm tắt kiến thức', icon: BookOpen }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Thanh điều hướng cố định */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-3">
            {/* Logo & Tiêu đề */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center text-white shadow-md">
                <Heart className="w-5 h-5 fill-white" />
              </div>
              <div>
                <h1 className="font-extrabold text-slate-900 text-base sm:text-lg leading-tight">
                  Cấu tạo & Hoạt động của Hệ mạch
                </h1>
                <p className="text-xs text-slate-500">Phòng thí nghiệm mô phỏng Sinh học tương tác</p>
              </div>
            </div>

            {/* Tabs điều hướng */}
            <nav className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap flex items-center gap-2 transition-all ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Nội dung chính */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'structure' && <StructureSection />}
        {activeTab === 'hemodynamics' && <PressureVelocitySection />}
        {activeTab === 'exchange' && <CapillaryExchangeSection />}
        {activeTab === 'summary' && <SummarySection />}
      </main>
    </div>
  );
}