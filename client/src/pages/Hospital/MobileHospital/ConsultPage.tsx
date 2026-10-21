import { useState } from 'react';
import {
  Search,
  User,
  Image as ImageIcon,
  Send,
  ChevronLeft,
  Phone,
  MoreVertical,
  Clock,
  MessageCircle,
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
import { Badge } from '@client/src/components/ui/badge';

const consults = [
  { id: 1, doctor: '张明华', title: '主任医师', dept: '心血管内科', type: '图文', patient: '我自己', lastMsg: '好的，按这个剂量服用一周后复查', time: '10:30', status: '进行中', unread: 2 },
  { id: 2, doctor: '李医生', title: '副主任医师', dept: '呼吸内科', type: '电话', patient: '父亲', lastMsg: '检查结果已收到，建议...', time: '昨天', status: '进行中', unread: 1 },
  { id: 3, doctor: '王医生', title: '主治医师', dept: '消化内科', type: '视频', patient: '我自己', lastMsg: '好的，我知道了', time: '2天前', status: '已完成', unread: 0 },
  { id: 4, doctor: '赵医生', title: '主任医师', dept: '骨科', type: '图文', patient: '母亲', lastMsg: '康复训练指导已发送', time: '3天前', status: '已完成', unread: 0 },
];

const messages = [
  { id: 1, type: 'doctor', content: '您好，请问有什么可以帮您？', time: '10:00' },
  { id: 2, type: 'patient', content: '医生您好，我最近经常感觉胸闷，特别是活动后比较明显，休息一下能缓解。', time: '10:02' },
  { id: 3, type: 'patient', content: '之前有高血压病史，一直在吃药控制。', time: '10:02' },
  { id: 4, type: 'doctor', content: '您好，胸闷的情况持续多久了？每次持续大约多长时间？有没有胸痛、心慌的感觉？', time: '10:05' },
  { id: 5, type: 'patient', content: '大概有一周左右了，每次几分钟就好了，没有胸痛，有时候有点心慌。', time: '10:08' },
  { id: 6, type: 'doctor', content: '好的，根据您的描述，考虑可能是冠心病心绞痛的表现。建议您：\n1. 尽快到医院做心电图检查\n2. 避免剧烈运动和情绪激动\n3. 身边常备硝酸甘油\n4. 控制好血压', time: '10:10' },
  { id: 7, type: 'patient', content: '好的医生，我明天就去做检查，硝酸甘油我家里有的。', time: '10:12' },
  { id: 8, type: 'doctor', content: '好的，按这个剂量服用一周后复查，有问题随时联系我。', time: '10:30' },
];

export default function ConsultPage() {
  const [activeTab, setActiveTab] = useState('ongoing');
  const [showChat, setShowChat] = useState(false);
  const [currentConsult, setCurrentConsult] = useState<typeof consults[0] | null>(null);
  const [inputValue, setInputValue] = useState('');

  const handleOpenChat = (consult: typeof consults[0]) => {
    setCurrentConsult(consult);
    setShowChat(true);
  };

  const getTypeColor = (type: string) => {
    const map: Record<string, string> = {
      '图文': 'bg-blue-500',
      '电话': 'bg-emerald-500',
      '视频': 'bg-purple-500',
    };
    return map[type] || 'bg-blue-500';
  };

  // 聊天界面
  if (showChat && currentConsult) {
    return (
      <div className="h-full flex flex-col bg-slate-50">
        {/* 顶部栏 */}
        <div className="h-12 bg-white border-b border-slate-200 flex items-center px-3 gap-2 flex-shrink-0">
          <button onClick={() => setShowChat(false)} className="text-slate-600">
            <ChevronLeft size={20} />
          </button>
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-800">{currentConsult.doctor}</p>
            <p className="text-xs text-slate-500">{currentConsult.dept} · {currentConsult.title}</p>
          </div>
          <button className="text-slate-400">
            <Phone size={18} />
          </button>
          <button className="text-slate-400">
            <MoreVertical size={18} />
          </button>
        </div>

        {/* 消息区 */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.type === 'patient' ? 'justify-end' : 'justify-start'}`}>
              {msg.type === 'doctor' && (
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-2 flex-shrink-0">
                  <User className="w-4 h-4 text-blue-600" />
                </div>
              )}
              <div className={`max-w-[75%] ${msg.type === 'patient' ? 'order-first mr-2' : ''}`}>
                <div className={`text-sm px-3 py-2 rounded-2xl whitespace-pre-wrap ${
                  msg.type === 'patient'
                    ? 'bg-blue-600 text-white rounded-tr-sm'
                    : 'bg-white text-slate-700 rounded-tl-sm shadow-sm'
                }`}>
                  {msg.content}
                </div>
                <p className={`text-[10px] text-slate-400 mt-1 ${msg.type === 'patient' ? 'text-right' : ''}`}>
                  {msg.time}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* 输入区 */}
        <div className="bg-white border-t border-slate-200 p-2 flex items-end gap-2 flex-shrink-0">
          <button className="text-slate-400 p-1.5">
            <ImageIcon size={20} />
          </button>
          <div className="flex-1">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="输入消息..."
              className="w-full min-h-[36px] max-h-24 px-3 py-2 bg-slate-100 rounded-xl text-sm outline-none resize-none"
              rows={1}
            />
          </div>
          <button className="p-2 bg-blue-600 text-white rounded-full">
            <Send size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* 顶部搜索栏 */}
      <div className="bg-white border-b border-slate-200 p-3 flex-shrink-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="搜索医生、问诊记录"
            className="w-full h-9 pl-9 pr-4 rounded-full bg-slate-100 text-sm outline-none"
          />
        </div>
      </div>

      {/* Tab */}
      <div className="bg-white px-3 flex-shrink-0">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full">
            <TabsTrigger value="ongoing" className="flex-1">
              进行中
              <Badge variant="destructive" className="ml-1 text-[10px]">2</Badge>
            </TabsTrigger>
            <TabsTrigger value="done" className="flex-1">已完成</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* 问诊列表 */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {consults
          .filter((c) => activeTab === 'ongoing' ? c.status === '进行中' : c.status === '已完成')
          .map((consult) => (
            <div
              key={consult.id}
              onClick={() => handleOpenChat(consult)}
              className="bg-white rounded-xl p-3 flex gap-3 active:bg-slate-50"
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full ${getTypeColor(consult.type)} flex items-center justify-center`}>
                  <MessageCircle size={8} className="text-white" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium text-slate-800">{consult.doctor}</span>
                    <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-600 border-blue-200">
                      {consult.type}
                    </Badge>
                  </div>
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock size={10} />
                    {consult.time}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{consult.dept} · {consult.title}</p>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-slate-400 truncate flex-1">{consult.lastMsg}</p>
                  {consult.unread > 0 && (
                    <Badge variant="destructive" className="text-[10px] ml-2">{consult.unread}</Badge>
                  )}
                </div>
              </div>
            </div>
          ))}

        {activeTab === 'ongoing' && consults.filter((c) => c.status === '进行中').length === 0 && (
          <div className="text-center py-10 text-slate-400 text-sm">
            暂无进行中的问诊
          </div>
        )}
      </div>
    </div>
  );
}
