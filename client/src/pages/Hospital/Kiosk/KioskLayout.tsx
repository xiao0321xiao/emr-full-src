import { Outlet } from 'react-router-dom';
import { Phone, HelpCircle, Clock, Building2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import '../hospital-tables.css';

export default function KioskLayout() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (d: Date) => {
    return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  };

  return (
    <div className="hospital-layout min-h-screen bg-gradient-to-b from-slate-800 to-slate-900 flex items-center justify-center p-6">
      {/* 设备外壳 */}
      <div className="relative">
        {/* 外壳边框 */}
        <div className="bg-slate-900 rounded-[40px] p-4 shadow-2xl border-4 border-slate-700">
          {/* 屏幕区域 */}
          <div
            className="bg-white rounded-[28px] overflow-hidden shadow-inner"
            style={{ width: '420px', height: '720px' }}
          >
            <div className="flex flex-col h-full">
              {/* 顶部 */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-5 py-4">
                <div className="flex items-center gap-2 mb-1">
                  <Building2 size={24} />
                  <span className="text-lg font-bold">奶龙国第一人民医院</span>
                </div>
                <p className="text-sm text-blue-100">欢迎使用自助服务终端</p>
                <div className="text-right mt-1">
                  <p className="text-2xl font-mono font-bold">{formatTime(currentTime)}</p>
                  <p className="text-xs text-blue-100">{formatDate(currentTime)}</p>
                </div>
              </div>

              {/* 中间内容区 */}
              <div className="flex-1 overflow-y-auto bg-slate-50">
                <Outlet />
              </div>

              {/* 底部 */}
              <div className="bg-slate-100 border-t border-slate-200 px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Phone size={12} />
                    <span>服务热线：400-123-4567</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-blue-600">
                    <HelpCircle size={12} />
                    <span>操作指引</span>
                  </div>
                </div>
                <div className="text-center text-[10px] text-slate-400 mt-1.5">
                  请触摸屏幕选择您需要的服务
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 设备底座装饰 */}
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-32 h-3 bg-slate-600 rounded-full blur-sm" />
      </div>
    </div>
  );
}
