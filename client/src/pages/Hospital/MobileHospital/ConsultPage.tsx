import { useState, useEffect, useRef } from 'react';
import ListLoader from '@client/src/components/ListLoader';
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
import * as api from '@client/src/api/his';
import type { HisUser } from '@shared/api.interface';

interface ConsultRecord {
  id: string;
  doctorId: string;
  doctorName: string;
  doctorTitle: string;
  dept: string;
  type: '图文' | '电话' | '视频';
  patient: string;
  lastMsg: string;
  time: string;
  status: '进行中' | '已完成';
  unread: number;
}

interface ChatMessage {
  id: string;
  type: 'doctor' | 'patient';
  content: string;
  time: string;
}

function initConsultRecords(doctors: HisUser[]): ConsultRecord[] {
  const types: ConsultRecord['type'][] = ['图文', '电话', '视频'];
  const patients = ['我自己', '父亲', '母亲', '家人'];
  return doctors.slice(0, 6).map((doc, i) => ({
    id: `consult-${doc.id}`,
    doctorId: doc.id,
    doctorName: doc.realName,
    doctorTitle: doc.title || '医师',
    dept: doc.department || '临床科室',
    type: types[i % 3],
    patient: patients[i % 4],
    lastMsg: i % 2 === 0
      ? '好的，按这个剂量服用一周后复查'
      : '检查结果已收到，建议进一步检查',
    time: i === 0 ? '10:30' : i === 1 ? '昨天' : `${i}天前`,
    status: i < 2 ? '进行中' : '已完成',
    unread: i < 2 ? 2 - i : 0,
  }));
}

const defaultMessages: ChatMessage[] = [
  { id: '1', type: 'doctor', content: '您好，请问有什么可以帮您？', time: '10:00' },
  { id: '2', type: 'patient', content: '医生您好，我最近经常感觉胸闷，特别是活动后比较明显，休息一下能缓解。', time: '10:02' },
  { id: '3', type: 'patient', content: '之前有高血压病史，一直在吃药控制。', time: '10:02' },
  { id: '4', type: 'doctor', content: '您好，胸闷的情况持续多久了？每次持续大约多长时间？有没有胸痛、心慌的感觉？', time: '10:05' },
  { id: '5', type: 'patient', content: '大概有一周左右了，每次几分钟就好了，没有胸痛，有时候有点心慌。', time: '10:08' },
  { id: '6', type: 'doctor', content: '好的，根据您的描述，考虑可能是心脏方面的问题。建议您：\n1. 尽快到医院做心电图检查\n2. 避免剧烈运动和情绪激动\n3. 身边常备急救药物\n4. 控制好血压', time: '10:10' },
  { id: '7', type: 'patient', content: '好的医生，我明天就去做检查。', time: '10:12' },
];

export default function ConsultPage() {
  const [activeTab, setActiveTab] = useState('doctors');
  const [showChat, setShowChat] = useState(false);
  const [currentConsult, setCurrentConsult] = useState<ConsultRecord | null>(null);
  const [currentDoctor, setCurrentDoctor] = useState<HisUser | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(defaultMessages);
  const [doctors, setDoctors] = useState<HisUser[]>([]);
  const [consults, setConsults] = useState<ConsultRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    api.listUsers({ role: 'doctor' })
      .then((res) => {
        if (cancelled) return;
        const docList = res.items.filter((u) => u.isActive);
        setDoctors(docList);
        // Load consults from localStorage or generate from doctors
        try {
          const saved = JSON.parse(localStorage.getItem('mh_consults') || 'null');
          if (saved && saved.length > 0) {
            setConsults(saved);
          } else {
            const records = initConsultRecords(docList);
            setConsults(records);
          }
        } catch {
          setConsults(initConsultRecords(docList));
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => { cancelled = true; };
  }, []);

  const saveConsults = (records: ConsultRecord[]) => {
    setConsults(records);
    try {
      localStorage.setItem('mh_consults', JSON.stringify(records));
    } catch {
      // ignore
    }
  };

  const handleOpenChatFromList = (consult: ConsultRecord) => {
    setCurrentConsult(consult);
    setCurrentDoctor(null);
    setShowChat(true);
    // Mark as read
    const updated = consults.map((c) =>
      c.id === consult.id ? { ...c, unread: 0 } : c
    );
    saveConsults(updated);
  };

  const handleStartConsult = (doctor: HisUser) => {
    setCurrentDoctor(doctor);
    setCurrentConsult({
      id: `consult-new-${doctor.id}`,
      doctorId: doctor.id,
      doctorName: doctor.realName,
      doctorTitle: doctor.title || '医师',
      dept: doctor.department || '临床科室',
      type: '图文',
      patient: '我自己',
      lastMsg: '医生已接诊，请描述您的症状',
      time: '刚刚',
      status: '进行中',
      unread: 1,
    });
    setMessages([
      { id: '1', type: 'doctor', content: `您好，我是${doctor.realName}医生，请问有什么可以帮您？`, time: '刚刚' },
    ]);
    setShowChat(true);
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      type: 'patient',
      content: inputValue.trim(),
      time: timeStr,
    };
    const updated = [...messages, newMsg];
    setMessages(updated);
    setInputValue('');

    // Simulate doctor reply
    setTimeout(() => {
      const replyMsg: ChatMessage = {
        id: `msg-${Date.now()}-reply`,
        type: 'doctor',
        content: '好的，我已收到您的问题，正在为您分析，请稍候。建议您先注意休息，避免劳累。',
        time: `${String(new Date().getHours()).padStart(2, '0')}:${String(new Date().getMinutes()).padStart(2, '0')}`,
      };
      setMessages((prev) => [...prev, replyMsg]);
    }, 1200);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, showChat]);

  const getTypeColor = (type: string) => {
    const map: Record<string, string> = {
      '图文': 'bg-blue-500',
      '电话': 'bg-emerald-500',
      '视频': 'bg-purple-500',
    };
    return map[type] || 'bg-blue-500';
  };

  // 聊天界面
  if (showChat && (currentConsult || currentDoctor)) {
    const displayName = currentConsult?.doctorName || currentDoctor?.realName || '医生';
    const displayTitle = currentConsult?.doctorTitle || currentDoctor?.title || '';
    const displayDept = currentConsult?.dept || currentDoctor?.department || '';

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
            <p className="text-sm font-medium text-slate-800">{displayName}</p>
            <p className="text-xs text-slate-500">{displayDept} · {displayTitle}</p>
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
          <div ref={messagesEndRef} />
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
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="输入消息..."
              className="w-full min-h-[36px] max-h-24 px-3 py-2 bg-slate-100 rounded-xl text-sm outline-none resize-none"
              rows={1}
            />
          </div>
          <button onClick={handleSendMessage} className="p-2 bg-blue-600 text-white rounded-full">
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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        {/* Tab */}
        <div className="bg-white px-3 flex-shrink-0 border-b border-slate-200">
          <TabsList className="w-full">
            <TabsTrigger value="doctors" className="flex-1">找医生</TabsTrigger>
            <TabsTrigger value="ongoing" className="flex-1">
              进行中
              {consults.filter((c) => c.status === '进行中').length > 0 && (
                <Badge variant="destructive" className="ml-1 text-[10px]">
                  {consults.filter((c) => c.status === '进行中').length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="done" className="flex-1">已完成</TabsTrigger>
          </TabsList>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {loading ? (
            <ListLoader />
          ) : (
            <>
              <TabsContent value="doctors" className="p-0 m-0 space-y-3 h-full">
              {doctors.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm">暂无医生数据</div>
              ) : (
                doctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white rounded-xl p-3 flex gap-3"
                  >
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-800">{doc.realName}</span>
                        {doc.title && (
                          <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-600 border-blue-200">
                            {doc.title}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{doc.department || '临床科室'}</p>
                      {doc.level && (
                        <p className="text-xs text-slate-400 mt-0.5 truncate">擅长：{doc.level}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleStartConsult(doc)}
                      className="self-center px-3 py-1.5 bg-blue-600 text-white text-xs rounded-full flex items-center gap-1 flex-shrink-0"
                    >
                      <MessageCircle size={12} />
                      问诊
                    </button>
                  </div>
                ))
              )}
            </TabsContent>

            <TabsContent value="ongoing" className="p-0 m-0 space-y-3">
              {consults.filter((c) => c.status === '进行中').length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm">
                  暂无进行中的问诊
                </div>
              ) : (
                consults
                  .filter((c) => c.status === '进行中')
                  .map((consult) => (
                    <div
                      key={consult.id}
                      onClick={() => handleOpenChatFromList(consult)}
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
                            <span className="text-sm font-medium text-slate-800">{consult.doctorName}</span>
                            <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-600 border-blue-200">
                              {consult.type}
                            </Badge>
                          </div>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock size={10} />
                            {consult.time}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{consult.dept} · {consult.doctorTitle}</p>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-slate-400 truncate flex-1">{consult.lastMsg}</p>
                          {consult.unread > 0 && (
                            <Badge variant="destructive" className="text-[10px] ml-2">{consult.unread}</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
              )}
            </TabsContent>

            <TabsContent value="done" className="p-0 m-0 space-y-3">
              {consults.filter((c) => c.status === '已完成').length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm">
                  暂无已完成的问诊
                </div>
              ) : (
                consults
                  .filter((c) => c.status === '已完成')
                  .map((consult) => (
                    <div
                      key={consult.id}
                      onClick={() => handleOpenChatFromList(consult)}
                      className="bg-white rounded-xl p-3 flex gap-3 active:bg-slate-50 opacity-80"
                    >
                      <div className="relative">
                        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                          <User className="w-6 h-6 text-slate-400" />
                        </div>
                        <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full ${getTypeColor(consult.type)} flex items-center justify-center opacity-70`}>
                          <MessageCircle size={8} className="text-white" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-medium text-slate-800">{consult.doctorName}</span>
                            <Badge variant="outline" className="text-[10px] bg-slate-50 text-slate-500 border-slate-200">
                              {consult.type}
                            </Badge>
                          </div>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock size={10} />
                            {consult.time}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{consult.dept} · {consult.doctorTitle}</p>
                        <p className="text-xs text-slate-400 mt-1 truncate">{consult.lastMsg}</p>
                      </div>
                    </div>
                  ))
              )}
            </TabsContent>
          </>
        )}
        </div>
      </Tabs>
    </div>
  );
}
