import { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listExamRequests } from '@client/src/api/his';
import type { HisExamRequest } from '@shared/api.interface';
import { formatAge } from '@shared/utils/age';
import {
  Eye,
  User,
  ZoomIn,
  ZoomOut,
  Move,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  ChevronLeft,
  ChevronRight,
  FileText,
  Save,
  CheckCircle,
  ThumbsUp,
  AlertTriangle,
  ImageIcon,
  Play,
  Pause,
  Maximize2,
  Sliders,
  Ruler,
  CircleDot,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';

const patientInfo = {
  name: '',
  patientId: '',
  gender: '',
  age: 0,
  dept: '',
  bedNo: '',
  diagnosis: '',
  doctor: '',
};

const studyInfo = {
  accessionNo: '',
  modality: 'CT',
  bodyPart: '',
  studyType: '',
  examDate: '',
  seriesCount: 0,
  imageCount: 0,
  thickness: '1.0mm',
  kvp: '120kV',
  mas: '200mAs',
  scanner: '',
};

const EMPTY_SERIES: { id: number; name: string; images: number; description: string }[] = [];

const REPORT_TEMPLATES: Record<string, string> = {
  '胸部CT模板': '【影像所见】\n双肺纹理清晰，走行自然，肺野透光度良好。双肺未见明显异常密度影。纵隔居中，心影大小形态正常。纵隔内未见明显肿大淋巴结。双侧胸膜无增厚，胸腔未见积液。所见肋骨骨质未见明显异常。\n\n【印象】\n胸部CT平扫未见明显异常。',
  '头颅CT模板': '【影像所见】\n脑实质密度均匀，各脑沟、脑池及脑室系统大小形态未见明显异常。中线结构居中。颅骨骨质未见明显异常。\n\n【印象】\n头颅CT平扫未见明显异常。',
  '腹部CT模板': '【影像所见】\n肝脏大小形态正常，实质密度均匀，未见明显异常密度影。胆囊不大，壁不厚，腔内未见明显异常密度。脾脏、胰腺及双肾大小形态及密度未见明显异常。腹腔及腹膜后未见明显肿大淋巴结。腹腔未见积液。\n\n【印象】\n腹部CT平扫未见明显异常。',
  '肺部结节模板': '【影像所见】\n右肺上叶见一大小约XX×XXcm结节状高密度影，边缘呈分叶状，可见毛刺征，增强扫描呈明显不均匀强化。余双肺纹理清晰。纵隔居中，纵隔内见多发肿大淋巴结。心影大小形态正常。双侧胸膜无增厚，胸腔未见积液。\n\n【印象】\n1. 右肺上叶占位性病变，考虑周围型肺癌可能大，建议进一步检查。\n2. 纵隔淋巴结肿大，考虑转移可能。',
};

const COMMON_PHRASES = ['未见明显异常', '建议进一步检查', '定期复查', '结合临床', '建议增强扫描', '随访观察'];

interface MeasurePoint {
  x: number;
  y: number;
}

interface MeasureLine extends MeasurePoint {
  id: string;
  x2: number;
  y2: number;
  distance: number;
}

interface AngleMeasure {
  id: string;
  p1: MeasurePoint;
  p2: MeasurePoint;
  p3: MeasurePoint;
  angle: number;
}

export default function ViewerPage() {
  const [activeSeries, setActiveSeries] = useState<number | null>(null);
  const [currentImage, setCurrentImage] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [hFlip, setHFlip] = useState(false);
  const [vFlip, setVFlip] = useState(false);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [reportText, setReportText] = useState('【影像所见】\n\n【印象】\n');
  const [activeTool, setActiveTool] = useState('zoom');
  const [searchParams] = useSearchParams();
  const [exam, setExam] = useState<HisExamRequest | null>(null);

  useEffect(() => {
    let active = true;
    listExamRequests({ requestType: 'radiology' })
      .then((list) => {
        if (!active) return;
        const examId = searchParams.get('examId') || searchParams.get('id') || '';
        setExam((list ?? []).find((e) => e.id === examId) ?? null);
      })
      .catch(() => { if (active) setExam(null); });
    return () => { active = false; };
  }, [searchParams]);

  const patientInfo = {
    name: exam?.patientName ?? '',
    patientId: exam?.id ?? '',
    gender: '—',
    age: 0,
    dept: exam?.department || exam?.departmentTo || '',
    bedNo: '',
    diagnosis: exam?.examItem ?? '',
    doctor: exam?.orderingDoctor ?? '',
  };
  const studyInfo = {
    accessionNo: exam?.id ?? '',
    modality: (() => {
      const text = `${exam?.examItem ?? ''}`.toUpperCase();
      if (text.includes('MRI') || text.includes('磁共振')) return 'MR';
      if (text.includes('CT')) return 'CT';
      if (text.includes('超声') || text.includes('B超')) return 'US';
      if (text.includes('X') || text.includes('DR') || text.includes('胸片')) return 'DR';
      return exam ? 'RAD' : '—';
    })(),
    bodyPart: exam?.examItem ?? '',
    studyType: exam?.examCategory ?? exam?.examItem ?? '',
    examDate: exam?.resultTime ?? '',
    seriesCount: 0,
    imageCount: 0,
    thickness: '—',
    kvp: '—',
    mas: '—',
    scanner: '',
  };

  // 测量相关状态
  const [measureLines, setMeasureLines] = useState<MeasureLine[]>([]);
  const [measureStart, setMeasureStart] = useState<MeasurePoint | null>(null);
  const [angles, setAngles] = useState<AngleMeasure[]>([]);
  const [anglePoints, setAnglePoints] = useState<MeasurePoint[]>([]);
  const [playBlink, setPlayBlink] = useState(false);

  // 拖动状态
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const panStart = useRef({ x: 0, y: 0 });
  const windowStart = useRef({ brightness: 100, contrast: 100 });
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const currentSeriesData = EMPTY_SERIES.find((s) => s.id === activeSeries);

  const tools = [
    { key: 'zoom', icon: <ZoomIn className="w-4 h-4" />, label: '缩放' },
    { key: 'pan', icon: <Move className="w-4 h-4" />, label: '平移' },
    { key: 'rotate', icon: <RotateCw className="w-4 h-4" />, label: '旋转' },
    { key: 'hflip', icon: <FlipHorizontal className="w-4 h-4" />, label: '水平翻转' },
    { key: 'vflip', icon: <FlipVertical className="w-4 h-4" />, label: '垂直翻转' },
    { key: 'measure', icon: <Ruler className="w-4 h-4" />, label: '测量' },
    { key: 'angle', icon: <CircleDot className="w-4 h-4" />, label: '角度' },
    { key: 'window', icon: <Sliders className="w-4 h-4" />, label: '窗宽窗位' },
  ];

  // 播放动画（闪烁效果）
  useEffect(() => {
    if (!isPlaying) {
      setPlayBlink(false);
      return;
    }
    const interval = setInterval(() => {
      setPlayBlink((b) => !b);
    }, 500);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // 获取图像容器内的相对坐标
  const getRelativeCoords = useCallback((e: React.MouseEvent | MouseEvent): MeasurePoint => {
    const container = imageContainerRef.current;
    if (!container) return { x: 0, y: 0 };
    const rect = container.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  const handleToolClick = (toolKey: string) => {
    setActiveTool(toolKey);
    if (toolKey === 'rotate') {
      setRotation((r) => (r + 90) % 360);
      toast.info(`已旋转 ${(rotation + 90) % 360}°`);
    } else if (toolKey === 'hflip') {
      setHFlip((f) => !f);
      toast.info(hFlip ? '取消水平翻转' : '已水平翻转');
    } else if (toolKey === 'vflip') {
      setVFlip((f) => !f);
      toast.info(vFlip ? '取消垂直翻转' : '已垂直翻转');
    } else if (toolKey === 'measure') {
      toast.info('测量工具：在图像上点击两点绘制测量线');
    } else if (toolKey === 'angle') {
      setAnglePoints([]);
      toast.info('角度工具：在图像上点击三点绘制角度');
    } else if (toolKey === 'window') {
      toast.info('窗宽窗位：上下拖动调亮度，左右拖动调对比度');
    } else if (toolKey === 'pan') {
      toast.info('平移工具：按住鼠标拖动图像');
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const coords = getRelativeCoords(e);

    if (activeTool === 'pan') {
      isDragging.current = true;
      dragStart.current = { x: e.clientX, y: e.clientY };
      panStart.current = { x: panX, y: panY };
    } else if (activeTool === 'window') {
      isDragging.current = true;
      dragStart.current = { x: e.clientX, y: e.clientY };
      windowStart.current = { brightness, contrast };
    } else if (activeTool === 'measure') {
      if (!measureStart) {
        setMeasureStart(coords);
      } else {
        const dx = coords.x - measureStart.x;
        const dy = coords.y - measureStart.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const newLine: MeasureLine = {
          id: `measure-${Date.now()}`,
          x: measureStart.x,
          y: measureStart.y,
          x2: coords.x,
          y2: coords.y,
          distance,
        };
        setMeasureLines((prev) => [...prev, newLine]);
        setMeasureStart(null);
        toast.success(`测量距离：${distance.toFixed(1)} px`);
      }
    } else if (activeTool === 'angle') {
      const newPoints = [...anglePoints, coords];
      setAnglePoints(newPoints);
      if (newPoints.length === 3) {
        const [p1, p2, p3] = newPoints;
        const v1 = { x: p1.x - p2.x, y: p1.y - p2.y };
        const v2 = { x: p3.x - p2.x, y: p3.y - p2.y };
        const dot = v1.x * v2.x + v1.y * v2.y;
        const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
        const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y);
        const angleRad = Math.acos(Math.max(-1, Math.min(1, dot / (mag1 * mag2))));
        const angleDeg = (angleRad * 180) / Math.PI;
        const newAngle: AngleMeasure = {
          id: `angle-${Date.now()}`,
          p1, p2, p3,
          angle: angleDeg,
        };
        setAngles((prev) => [...prev, newAngle]);
        setAnglePoints([]);
        toast.success(`角度：${angleDeg.toFixed(1)}°`);
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;

    if (activeTool === 'pan') {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      setPanX(panStart.current.x + dx);
      setPanY(panStart.current.y + dy);
    } else if (activeTool === 'window') {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      // 左右拖调对比度（水平方向），上下拖调亮度（垂直方向）
      const newContrast = Math.max(50, Math.min(200, windowStart.current.contrast + dx * 0.5));
      const newBrightness = Math.max(50, Math.min(200, windowStart.current.brightness - dy * 0.5));
      setContrast(newContrast);
      setBrightness(newBrightness);
    }
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -10 : 10;
    setZoom((z) => Math.max(50, Math.min(400, z + delta)));
  };

  const handleInsertTemplate = (tplName: string) => {
    const tpl = REPORT_TEMPLATES[tplName];
    if (tpl) {
      setReportText(tpl);
      toast.success(`已插入模板：${tplName}`);
    }
  };

  const handleInsertPhrase = (phrase: string) => {
    setReportText((prev) => {
      const parts = prev.split('【印象】');
      const findings = parts[0] || '【影像所见】\n';
      const impression = parts[1] || '';
      return `${findings}${phrase}\n【印象】${impression}`;
    });
    toast.info(`已插入常用语：${phrase}`);
  };

  const handleSaveReport = () => {
    if (!reportText.trim() || reportText === '【影像所见】\n\n【印象】\n') {
      toast.warning('报告内容为空');
      return;
    }
    toast.success('报告已保存');
  };

  const handleSubmitReview = () => {
    if (!reportText.trim() || reportText === '【影像所见】\n\n【印象】\n') {
      toast.warning('请先书写报告内容');
      return;
    }
    toast.success('报告已提交审核');
  };

  const handleResetView = () => {
    setZoom(100);
    setRotation(0);
    setHFlip(false);
    setVFlip(false);
    setPanX(0);
    setPanY(0);
    setBrightness(100);
    setContrast(100);
    setMeasureLines([]);
    setAngles([]);
    setMeasureStart(null);
    setAnglePoints([]);
    toast.info('视图已重置');
  };

  const transformStyle = {
    transform: `translate(${panX}px, ${panY}px) scale(${zoom / 100}) rotate(${rotation}deg) scaleX(${hFlip ? -1 : 1}) scaleY(${vFlip ? -1 : 1})`,
    filter: `brightness(${brightness}%) contrast(${contrast}%)`,
    transition: isDragging.current ? 'none' : 'filter 0.2s ease',
  };

  const cursorMap: Record<string, string> = {
    zoom: 'zoom-in',
    pan: isDragging.current ? 'grabbing' : 'grab',
    rotate: 'pointer',
    hflip: 'pointer',
    vflip: 'pointer',
    measure: 'crosshair',
    angle: 'crosshair',
    window: 'ew-resize',
  };

  const findingsContent = reportText.split('【印象】')[0]?.replace('【影像所见】\n', '') || '';
  const impressionContent = reportText.split('【印象】')[1] || '';

  return (
    <div className="h-[calc(100vh-6rem)] flex gap-2 bg-slate-900">
      {/* 左侧：序列列表 */}
      <Card className="w-52 flex-shrink-0 flex flex-col overflow-hidden bg-slate-800 border-slate-700">
        <CardHeader className="py-2 px-3 border-b border-slate-700">
          <div className="text-sm font-medium text-white flex items-center gap-2">
            <ImageIcon className="w-4 h-4" />
            序列列表
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-2 space-y-1">
          {EMPTY_SERIES.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs">
              暂无序列数据
            </div>
          ) : (
            EMPTY_SERIES.map((series) => (
              <div
                key={series.id}
                onClick={() => {
                  setActiveSeries(series.id);
                  setCurrentImage(1);
                }}
                className={`p-2 rounded cursor-pointer transition-colors ${
                  activeSeries === series.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-slate-900 rounded flex items-center justify-center text-xs">
                    {series.images}张
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{series.name}</div>
                    <div className="text-xs opacity-70 truncate">{series.description}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* 中间：影像显示区 */}
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        {/* 患者信息条 */}
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="py-2 px-4 flex items-center justify-between text-sm">
            <div className="flex items-center gap-4 text-slate-200">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-blue-400" />
                <span className="font-medium">{patientInfo.name || '未选择患者'}</span>
                {patientInfo.name && (
                  <span className="text-slate-400 text-xs">
                    {patientInfo.gender} · {patientInfo.patientId}
                  </span>
                )}
              </div>
              <div className="text-slate-400">|</div>
              <Badge variant="outline" className="border-blue-400 text-blue-400 text-xs">
                {studyInfo.modality}
              </Badge>
              <span className="text-slate-300">{studyInfo.studyType || '未加载检查'}</span>
              <span className="text-slate-400">{studyInfo.examDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="ghost" className="h-7 text-slate-400 hover:text-white text-xs" onClick={handleResetView}>
                重置视图
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 工具栏 */}
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="py-2 px-3 flex items-center gap-1">
            {tools.map((tool) => (
              <Button
                key={tool.key}
                size="sm"
                variant={activeTool === tool.key ? 'default' : 'ghost'}
                className={`h-8 w-8 p-0 ${activeTool !== tool.key ? 'text-slate-400 hover:text-white hover:bg-slate-700' : ''}`}
                onClick={() => handleToolClick(tool.key)}
                title={tool.label}
              >
                {tool.icon}
              </Button>
            ))}
            <div className="w-px h-5 bg-slate-600 mx-1" />
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 text-slate-400 hover:text-white"
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
              title="缩小"
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <span className="text-xs text-slate-400 w-12 text-center">{zoom}%</span>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 text-slate-400 hover:text-white"
              onClick={() => setZoom((z) => Math.min(400, z + 10))}
              title="放大"
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <div className="w-px h-5 bg-slate-600 mx-1" />
            <Button
              size="sm"
              variant="ghost"
              className={`h-8 w-8 p-0 ${isPlaying ? 'text-blue-400' : 'text-slate-400 hover:text-white'}`}
              onClick={() => setIsPlaying(!isPlaying)}
              title={isPlaying ? '暂停' : '播放'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <div className="flex-1" />
            <Button size="sm" variant="ghost" className="h-8 text-slate-400 hover:text-white text-xs">
              {currentImage}/1
            </Button>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-white" title="全屏">
              <Maximize2 className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>

        {/* 主影像区 */}
        <Card
          className="flex-1 bg-black border-slate-700 overflow-hidden relative"
          ref={imageContainerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          style={{ cursor: cursorMap[activeTool] || 'default' }}
        >
          {/* 模拟影像区 */}
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div
              className="relative"
              style={transformStyle}
            >
              {/* 模拟CT图像 - 用CSS渐变模拟 */}
              <div
                className={`w-[400px] h-[400px] rounded-full relative ${playBlink && isPlaying ? 'opacity-80' : 'opacity-100'}`}
                style={{
                  background: 'radial-gradient(ellipse at center, #4a5568 0%, #2d3748 30%, #1a202c 60%, #000 100%)',
                  transition: 'opacity 0.3s ease',
                }}
              >
                {/* 模拟肺部区域 */}
                <div className="absolute top-[20%] left-[25%] w-[20%] h-[30%] rounded-full opacity-60"
                  style={{ background: 'radial-gradient(ellipse at center, #1a202c 0%, #2d3748 100%)' }}
                />
                <div className="absolute top-[20%] right-[25%] w-[20%] h-[30%] rounded-full opacity-60"
                  style={{ background: 'radial-gradient(ellipse at center, #1a202c 0%, #2d3748 100%)' }}
                />
                {/* 脊柱 */}
                <div className="absolute bottom-[25%] left-1/2 -translate-x-1/2 w-8 h-12 bg-slate-600 rounded-full opacity-40" />
              </div>
            </div>

          {/* SVG 叠加层：测量线、角度（容器层，不随图像变换） */}
          <svg
            className="absolute inset-0 pointer-events-none z-20"
            style={{ width: '100%', height: '100%' }}
          >
            {/* 测量线 */}
            {measureLines.map((line) => (
              <g key={line.id}>
                <line
                  x1={line.x}
                  y1={line.y}
                  x2={line.x2}
                  y2={line.y2}
                  stroke="#facc15"
                  strokeWidth="1.5"
                  strokeDasharray="4 2"
                />
                <circle cx={line.x} cy={line.y} r="3" fill="#facc15" />
                <circle cx={line.x2} cy={line.y2} r="3" fill="#facc15" />
                <text
                  x={(line.x + line.x2) / 2}
                  y={(line.y + line.y2) / 2 - 6}
                  fill="#facc15"
                  fontSize="11"
                  fontWeight="bold"
                  textAnchor="middle"
                  style={{ paintOrder: 'stroke', stroke: '#000', strokeWidth: 2 }}
                >
                  {line.distance.toFixed(1)} px
                </text>
              </g>
            ))}

            {/* 正在绘制的测量线起点 */}
            {measureStart && (
              <circle cx={measureStart.x} cy={measureStart.y} r="4" fill="#facc15" className="animate-pulse" />
            )}

            {/* 角度测量 */}
            {angles.map((a) => {
              const radius = 30;
              const angle1 = Math.atan2(a.p1.y - a.p2.y, a.p1.x - a.p2.x);
              const angle2 = Math.atan2(a.p3.y - a.p2.y, a.p3.x - a.p2.x);
              const startX = a.p2.x + radius * Math.cos(angle1);
              const startY = a.p2.y + radius * Math.sin(angle1);
              const endX = a.p2.x + radius * Math.cos(angle2);
              const endY = a.p2.y + radius * Math.sin(angle2);
              const largeArc = Math.abs(angle2 - angle1) > Math.PI ? 1 : 0;
              const sweep = angle2 > angle1 ? 1 : 0;
              const midAngle = (angle1 + angle2) / 2;
              const labelX = a.p2.x + (radius + 12) * Math.cos(midAngle);
              const labelY = a.p2.y + (radius + 12) * Math.sin(midAngle);
              return (
                <g key={a.id}>
                  <line x1={a.p1.x} y1={a.p1.y} x2={a.p2.x} y2={a.p2.y} stroke="#22d3ee" strokeWidth="1.5" />
                  <line x1={a.p3.x} y1={a.p3.y} x2={a.p2.x} y2={a.p2.y} stroke="#22d3ee" strokeWidth="1.5" />
                  <path
                    d={`M ${startX} ${startY} A ${radius} ${radius} 0 ${largeArc} ${sweep} ${endX} ${endY}`}
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="1.5"
                  />
                  <circle cx={a.p1.x} cy={a.p1.y} r="3" fill="#22d3ee" />
                  <circle cx={a.p2.x} cy={a.p2.y} r="3" fill="#22d3ee" />
                  <circle cx={a.p3.x} cy={a.p3.y} r="3" fill="#22d3ee" />
                  <text
                    x={labelX}
                    y={labelY}
                    fill="#22d3ee"
                    fontSize="11"
                    fontWeight="bold"
                    textAnchor="middle"
                    style={{ paintOrder: 'stroke', stroke: '#000', strokeWidth: 2 }}
                  >
                    {a.angle.toFixed(1)}°
                  </text>
                </g>
              );
            })}

            {/* 角度绘制中的点 */}
            {anglePoints.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="4" fill="#22d3ee" className="animate-pulse" />
            ))}
          </svg>

            {/* 图像信息叠加 */}
            <div className="absolute top-3 left-3 text-xs text-slate-400 space-y-1 z-10">
              <div>序列：{currentSeriesData?.name || '-'}</div>
              <div>层厚：{studyInfo.thickness}</div>
              <div>窗宽/窗位：{contrast.toFixed(0)}/{brightness.toFixed(0)}</div>
            </div>
            <div className="absolute top-3 right-3 text-xs text-slate-400 text-right space-y-1 z-10">
              <div>{studyInfo.modality} · {studyInfo.bodyPart || '-'}</div>
              <div>Image {currentImage}/{currentSeriesData?.images || 1}</div>
              <div className="text-blue-400">W {zoom}%</div>
            </div>
            <div className="absolute bottom-3 left-3 text-xs text-slate-400 z-10">
              {studyInfo.scanner || '-'}
            </div>
            <div className="absolute bottom-3 right-3 text-xs text-slate-400 z-10">
              {studyInfo.kvp} / {studyInfo.mas}
            </div>

            {/* 工具提示 */}
            {activeTool === 'measure' && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <div className="text-yellow-400 text-xs bg-black/60 px-3 py-1.5 rounded">
                  {measureStart ? '点击第二点完成测量' : '点击第一点开始测量'}
                </div>
              </div>
            )}
            {activeTool === 'angle' && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <div className="text-cyan-400 text-xs bg-black/60 px-3 py-1.5 rounded">
                  点击第 {anglePoints.length + 1}/3 点
                </div>
              </div>
            )}
            {activeTool === 'window' && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                <div className="text-blue-400 text-xs bg-black/60 px-3 py-1.5 rounded text-center">
                  <div>亮度: {brightness.toFixed(0)}%</div>
                  <div>对比度: {contrast.toFixed(0)}%</div>
                </div>
              </div>
            )}
          </div>

          {/* 图像导航滑块 */}
          <div className="absolute bottom-0 left-0 right-0 px-4 py-2 bg-slate-900/80">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0 text-slate-400 hover:text-white"
                onClick={() => setCurrentImage((i) => Math.max(1, i - 1))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <input
                type="range"
                min="1"
                max={currentSeriesData?.images || 1}
                value={currentImage}
                onChange={(e) => setCurrentImage(parseInt(e.target.value))}
                className="flex-1 accent-blue-500"
              />
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0 text-slate-400 hover:text-white"
                onClick={() => setCurrentImage((i) => Math.min(currentSeriesData?.images || 1, i + 1))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <span className="text-xs text-slate-400 w-16 text-right">
                {currentImage} / {currentSeriesData?.images || 1}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* 右侧：报告书写区 */}
      <Card className="w-80 flex-shrink-0 flex flex-col overflow-hidden">
        <CardHeader className="py-2 px-3 border-b border-slate-200">
          <div className="text-sm font-medium text-slate-700 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            影像报告
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto p-3 space-y-3">
          {/* 基本信息 */}
          <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">检查号</span>
              <span className="text-slate-700 font-mono">{studyInfo.accessionNo || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">检查类型</span>
              <span className="text-slate-700">{studyInfo.studyType || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">申请科室</span>
              <span className="text-slate-700">{patientInfo.dept || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">临床诊断</span>
              <span className="text-slate-700">{patientInfo.diagnosis || '-'}</span>
            </div>
          </div>

          {/* 报告模板 */}
          <Tabs defaultValue="template">
            <TabsList className="w-full h-8">
              <TabsTrigger value="template" className="flex-1 text-xs h-7">报告模板</TabsTrigger>
              <TabsTrigger value="dict" className="flex-1 text-xs h-7">常用语</TabsTrigger>
            </TabsList>
            <TabsContent value="template" className="mt-2 space-y-1">
              {Object.keys(REPORT_TEMPLATES).map((tpl) => (
                <button
                  key={tpl}
                  className="w-full text-left px-2 py-1.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
                  onClick={() => handleInsertTemplate(tpl)}
                >
                  {tpl}
                </button>
              ))}
            </TabsContent>
            <TabsContent value="dict" className="mt-2 space-y-1">
              {COMMON_PHRASES.map((phrase) => (
                <button
                  key={phrase}
                  className="w-full text-left px-2 py-1.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
                  onClick={() => handleInsertPhrase(phrase)}
                >
                  {phrase}
                </button>
              ))}
            </TabsContent>
          </Tabs>

          {/* 报告文本 */}
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">影像所见</label>
            <Textarea
              value={findingsContent}
              className="text-xs min-h-[10rem]"
              onChange={(e) => {
                setReportText(`【影像所见】\n${e.target.value}【印象】${impressionContent}`);
              }}
              placeholder="请输入影像所见..."
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">诊断印象</label>
            <Textarea
              value={impressionContent}
              className="text-xs min-h-[6rem]"
              onChange={(e) => {
                setReportText(`【影像所见】\n${findingsContent}【印象】${e.target.value}`);
              }}
              placeholder="请输入诊断印象..."
            />
          </div>

          <div className="pt-2 border-t border-slate-200 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" onClick={handleSaveReport}>
                <Save className="w-3 h-3 mr-1" />
                保存
              </Button>
              <Button variant="default" size="sm" onClick={handleSubmitReview}>
                <CheckCircle className="w-3 h-3 mr-1" />
                提交审核
              </Button>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>报告医师：未指定</span>
              <span>审核医师：待审核</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
