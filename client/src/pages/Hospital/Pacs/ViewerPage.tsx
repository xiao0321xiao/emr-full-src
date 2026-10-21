import { useState } from 'react';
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
  Droplets,
  Ruler,
  CircleDot,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Textarea } from '@client/src/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';

const MOCK_PATIENT_INFO = {
  name: '李大明',
  patientId: 'P001',
  gender: '男',
  age: 58,
  dept: '呼吸内科',
  bedNo: '2F-203-02',
  diagnosis: '肺部占位性质待查',
  doctor: '张医生',
};

const MOCK_STUDY_INFO = {
  accessionNo: 'ACC20240115001',
  modality: 'CT',
  bodyPart: '胸部',
  studyType: '胸部CT平扫+增强',
  examDate: '2024-01-15 14:20',
  seriesCount: 6,
  imageCount: 128,
  thickness: '1.0mm',
  kvp: '120kV',
  mas: '200mAs',
  scanner: 'Philips Brilliance 64排CT',
};

const MOCK_SERIES = [
  { id: 1, name: '定位像', images: 3, description: 'Scout View' },
  { id: 2, name: '平扫-轴位', images: 64, description: 'Axial 5mm' },
  { id: 3, name: '增强-动脉期', images: 48, description: 'CE-Axial 1mm' },
  { id: 4, name: '增强-静脉期', images: 48, description: 'CE-Axial 1mm' },
  { id: 5, name: '冠状位重建', images: 32, description: 'Coronal MPR' },
  { id: 6, name: '矢状位重建', images: 32, description: 'Sagittal MPR' },
];

export default function ViewerPage() {
  const [activeSeries, setActiveSeries] = useState(3);
  const [currentImage, setCurrentImage] = useState(24);
  const [isPlaying, setIsPlaying] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [reportText, setReportText] = useState(
    '【影像所见】\n双肺纹理清晰，右肺上叶见一大小约2.5×3.0cm结节状高密度影，边缘呈分叶状，可见毛刺征，增强扫描呈明显不均匀强化。左肺下叶见少许条索状高密度影。纵隔居中，纵隔内见多发肿大淋巴结，最大者短径约1.5cm。心影大小形态正常。双侧胸膜无增厚，胸腔未见积液。所见肋骨骨质未见明显异常。\n\n【印象】\n1. 右肺上叶占位性病变，考虑周围型肺癌可能大，建议进一步检查。\n2. 纵隔淋巴结肿大，考虑转移可能。\n3. 左肺下叶少许慢性炎症。'
  );
  const [activeTool, setActiveTool] = useState('zoom');

  const currentSeriesData = MOCK_SERIES.find((s) => s.id === activeSeries);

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
          {MOCK_SERIES.map((series) => (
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
          ))}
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
                <span className="font-medium">{MOCK_PATIENT_INFO.name}</span>
                <span className="text-slate-400 text-xs">
                  {MOCK_PATIENT_INFO.gender} · {MOCK_PATIENT_INFO.age}岁 · {MOCK_PATIENT_INFO.patientId}
                </span>
              </div>
              <div className="text-slate-400">|</div>
              <Badge variant="outline" className="border-blue-400 text-blue-400 text-xs">
                {MOCK_STUDY_INFO.modality}
              </Badge>
              <span className="text-slate-300">{MOCK_STUDY_INFO.studyType}</span>
              <span className="text-slate-400">{MOCK_STUDY_INFO.examDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="destructive" className="text-xs">
                <AlertTriangle className="w-3 h-3 mr-1" />
                急诊
              </Badge>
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
                onClick={() => setActiveTool(tool.key)}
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
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            <span className="text-xs text-slate-400 w-12 text-center">{zoom}%</span>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 text-slate-400 hover:text-white"
              onClick={() => setZoom((z) => Math.min(400, z + 10))}
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
            <div className="w-px h-5 bg-slate-600 mx-1" />
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 text-slate-400 hover:text-white"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <div className="flex-1" />
            <Button size="sm" variant="ghost" className="h-8 text-slate-400 hover:text-white text-xs">
              1/1
            </Button>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-white">
              <Maximize2 className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>

        {/* 主影像区 */}
        <Card className="flex-1 bg-black border-slate-700 overflow-hidden relative">
          {/* 模拟影像区 */}
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            <div
              className="relative transition-transform"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              {/* 模拟CT图像 - 用CSS渐变模拟 */}
              <div className="w-[400px] h-[400px] rounded-full bg-gradient-radial relative"
                style={{
                  background: 'radial-gradient(ellipse at center, #4a5568 0%, #2d3748 30%, #1a202c 60%, #000 100%)'
                }}
              >
                {/* 模拟肺部区域 */}
                <div className="absolute top-[20%] left-[25%] w-[20%] h-[30%] rounded-full opacity-60"
                  style={{ background: 'radial-gradient(ellipse at center, #1a202c 0%, #2d3748 100%)' }}
                />
                <div className="absolute top-[20%] right-[25%] w-[20%] h-[30%] rounded-full opacity-60"
                  style={{ background: 'radial-gradient(ellipse at center, #1a202c 0%, #2d3748 100%)' }}
                />
                {/* 模拟结节标记 */}
                <div className="absolute top-[28%] left-[30%] w-4 h-4 border-2 border-yellow-400 rounded-full animate-pulse">
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-yellow-400 text-xs whitespace-nowrap">
                    结节 2.5cm
                  </div>
                </div>
                {/* 脊柱 */}
                <div className="absolute bottom-[25%] left-1/2 -translate-x-1/2 w-8 h-12 bg-slate-600 rounded-full opacity-40" />
              </div>
            </div>

            {/* 图像信息叠加 */}
            <div className="absolute top-3 left-3 text-xs text-slate-400 space-y-1">
              <div>序列：{currentSeriesData?.name}</div>
              <div>层厚：{MOCK_STUDY_INFO.thickness}</div>
              <div>窗宽/窗位：1500/-600</div>
            </div>
            <div className="absolute top-3 right-3 text-xs text-slate-400 text-right space-y-1">
              <div>{MOCK_STUDY_INFO.modality} · {MOCK_STUDY_INFO.bodyPart}</div>
              <div>Image {currentImage}/{currentSeriesData?.images}</div>
              <div className="text-blue-400">W {zoom}%</div>
            </div>
            <div className="absolute bottom-3 left-3 text-xs text-slate-400">
              {MOCK_STUDY_INFO.scanner}
            </div>
            <div className="absolute bottom-3 right-3 text-xs text-slate-400">
              {MOCK_STUDY_INFO.kvp} / {MOCK_STUDY_INFO.mas}
            </div>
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
                max={currentSeriesData?.images || 100}
                value={currentImage}
                onChange={(e) => setCurrentImage(parseInt(e.target.value))}
                className="flex-1 accent-blue-500"
              />
              <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0 text-slate-400 hover:text-white"
                onClick={() => setCurrentImage((i) => Math.min(currentSeriesData?.images || 100, i + 1))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <span className="text-xs text-slate-400 w-16 text-right">
                {currentImage} / {currentSeriesData?.images}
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
              <span className="text-slate-700 font-mono">{MOCK_STUDY_INFO.accessionNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">检查类型</span>
              <span className="text-slate-700">{MOCK_STUDY_INFO.studyType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">申请科室</span>
              <span className="text-slate-700">{MOCK_PATIENT_INFO.dept}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">临床诊断</span>
              <span className="text-slate-700">{MOCK_PATIENT_INFO.diagnosis}</span>
            </div>
          </div>

          {/* 报告模板 */}
          <Tabs defaultValue="template">
            <TabsList className="w-full h-8">
              <TabsTrigger value="template" className="flex-1 text-xs h-7">报告模板</TabsTrigger>
              <TabsTrigger value="dict" className="flex-1 text-xs h-7">常用语</TabsTrigger>
            </TabsList>
            <TabsContent value="template" className="mt-2 space-y-1">
              {['胸部CT模板', '头颅CT模板', '腹部CT模板', '肺部结节模板'].map((tpl) => (
                <button
                  key={tpl}
                  className="w-full text-left px-2 py-1.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
                >
                  {tpl}
                </button>
              ))}
            </TabsContent>
            <TabsContent value="dict" className="mt-2 space-y-1">
              {['未见明显异常', '建议进一步检查', '定期复查', '结合临床'].map((phrase) => (
                <button
                  key={phrase}
                  className="w-full text-left px-2 py-1.5 text-sm text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded"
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
              value={reportText.split('【印象】')[0].replace('【影像所见】\n', '')}
              className="text-xs h-40 resize-none"
              onChange={(e) => {
                const impression = reportText.split('【印象】')[1] || '';
                setReportText(`【影像所见】\n${e.target.value}\n【印象】${impression}`);
              }}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600 mb-1 block">诊断印象</label>
            <Textarea
              value={reportText.split('【印象】')[1] || ''}
              className="text-xs h-24 resize-none"
              onChange={(e) => {
                const findings = reportText.split('【印象】')[0] || '【影像所见】\n';
                setReportText(`${findings}【印象】${e.target.value}`);
              }}
            />
          </div>

          <div className="pt-2 border-t border-slate-200 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm">
                <Save className="w-3 h-3 mr-1" />
                保存
              </Button>
              <Button variant="default" size="sm">
                <CheckCircle className="w-3 h-3 mr-1" />
                提交审核
              </Button>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>报告医师：王影像</span>
              <span>审核医师：待审核</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
