'use client';

import { useState, useEffect, useRef } from 'react';
import { formatDistanceToNow, format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { 
  Heart, 
  Send, 
  ChevronDown, 
  MessageCircle, 
  Camera,
  Calendar,
  MapPin,
  Sparkles,
  Clock,
  Quote,
  Image as ImageIcon,
  X
} from 'lucide-react';

interface Post {
  id: number;
  content: string;
  image_url: string | null;
  created_at: string;
}

interface Message {
  id: number;
  content: string;
  author_name: string;
  is_owner: boolean;
  created_at: string;
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [sending, setSending] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 恋爱纪念日 - 可以修改成你们的日期
  const anniversaryDate = new Date('2023-02-14');
  const daysTogether = Math.floor((Date.now() - anniversaryDate.getTime()) / (1000 * 60 * 60 * 24));

  // 获取动态
  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/posts?limit=20');
      const json = await res.json();
      if (json.data) setPosts(json.data);
    } catch (err) {
      console.error('获取动态失败:', err);
    }
  };

  // 获取消息
  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/messages?limit=50');
      const json = await res.json();
      if (json.data) setMessages(json.data);
    } catch (err) {
      console.error('获取消息失败:', err);
    }
  };

  // 初始化
  useEffect(() => {
    fetchPosts();
    fetchMessages();
  }, []);

  // 消息滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 发送消息
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setSending(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: newMessage,
          author_name: authorName || '访客',
          is_owner: false,
        }),
      });
      const json = await res.json();
      if (json.data) {
        setMessages((prev) => [...prev, json.data]);
        setNewMessage('');
      }
    } catch (err) {
      console.error('发送消息失败:', err);
    }
    setSending(false);
  };

  // 滚动到指定区块
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // 提取有图片的动态作为照片墙
  const photoPosts = posts.filter(p => p.image_url);

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-pink-50 to-orange-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      
      {/* Hero 区块 - 浪漫渐变背景 */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* 装饰性背景 */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-pink-200/30 dark:bg-pink-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-rose-200/30 dark:bg-rose-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-100/20 dark:bg-orange-500/5 rounded-full blur-3xl" />
          
          {/* 漂浮的心形装饰 */}
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-float"
              style={{
                left: `${15 + i * 15}%`,
                top: `${10 + (i % 3) * 30}%`,
                animationDelay: `${i * 0.5}s`,
              }}
            >
              <Heart 
                className="w-4 h-4 text-pink-300/40 dark:text-pink-500/20" 
                fill="currentColor"
              />
            </div>
          ))}
        </div>

        <div className="relative z-10 text-center px-6">
          {/* 头像区域 */}
          <div className="flex justify-center items-center gap-4 mb-8">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-pink-300 to-rose-400 p-1 shadow-xl shadow-pink-200/50 dark:shadow-pink-500/20">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-pink-100 to-rose-100 dark:from-zinc-800 dark:to-zinc-700 flex items-center justify-center">
                <span className="text-3xl md:text-4xl">👩</span>
              </div>
            </div>
            <div className="relative">
              <Heart className="w-8 h-8 text-rose-400 animate-pulse" fill="currentColor" />
            </div>
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-blue-300 to-indigo-400 p-1 shadow-xl shadow-blue-200/50 dark:shadow-blue-500/20">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-zinc-800 dark:to-zinc-700 flex items-center justify-center">
                <span className="text-3xl md:text-4xl">👨</span>
              </div>
            </div>
          </div>

          {/* 标题 */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4">
            <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-orange-400 bg-clip-text text-transparent">
              我们的故事
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-400 mb-6 flex items-center justify-center gap-2">
            <Heart className="w-5 h-5 text-pink-400" fill="currentColor" />
            记录爱情中的每一个美好瞬间
            <Heart className="w-5 h-5 text-pink-400" fill="currentColor" />
          </p>

          {/* 恋爱天数 */}
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/70 dark:bg-zinc-800/70 rounded-full shadow-lg backdrop-blur-sm border border-pink-100 dark:border-zinc-700">
            <Calendar className="w-5 h-5 text-rose-400" />
            <span className="text-gray-600 dark:text-gray-300">
              在一起 <span className="font-bold text-rose-500 text-xl">{daysTogether}</span> 天
            </span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>

          {/* 滚动提示 */}
          <button 
            onClick={() => scrollToSection('photos')}
            className="mt-16 animate-bounce inline-flex flex-col items-center gap-2 text-gray-400 hover:text-rose-400 transition-colors"
          >
            <span className="text-sm">向下滑动</span>
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      </section>

      {/* 照片墙区块 */}
      <section id="photos" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center justify-center gap-3">
              <Camera className="w-8 h-8 text-pink-400" />
              照片墙
              <Camera className="w-8 h-8 text-pink-400" />
            </h2>
            <p className="text-gray-500 dark:text-gray-400">记录我们的美好时光</p>
          </div>

          {photoPosts.length === 0 ? (
            <div className="text-center py-16 bg-white/50 dark:bg-zinc-800/50 rounded-3xl border border-dashed border-pink-200 dark:border-zinc-700">
              <ImageIcon className="w-16 h-16 mx-auto text-pink-300 dark:text-pink-500/30 mb-4" />
              <p className="text-gray-400 dark:text-gray-500">还没有照片哦</p>
              <p className="text-sm text-gray-300 dark:text-gray-600 mt-2">去后台添加你们的照片吧~</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {photoPosts.map((post, index) => (
                <Dialog key={post.id}>
                  <DialogTrigger asChild>
                    <div 
                      className={`relative group cursor-pointer overflow-hidden rounded-2xl ${
                        index % 5 === 0 ? 'md:col-span-2 md:row-span-2' : ''
                      }`}
                    >
                      <img
                        src={post.image_url!}
                        alt={post.content}
                        className="w-full h-48 md:h-64 object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <p className="text-white text-sm line-clamp-2">{post.content}</p>
                          <p className="text-white/70 text-xs mt-1">
                            {format(new Date(post.created_at), 'yyyy年MM月dd日', { locale: zhCN })}
                          </p>
                        </div>
                      </div>
                    </div>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl p-0 overflow-hidden bg-transparent border-0">
                    <img
                      src={post.image_url!}
                      alt={post.content}
                      className="w-full h-auto max-h-[80vh] object-contain rounded-2xl"
                    />
                  </DialogContent>
                </Dialog>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 动态时间线 */}
      <section id="timeline" className="py-20 px-6 bg-white/30 dark:bg-zinc-900/30">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center justify-center gap-3">
              <Clock className="w-8 h-8 text-rose-400" />
              我们的故事
            </h2>
            <p className="text-gray-500 dark:text-gray-400">每一天都值得被记录</p>
          </div>

          {posts.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Quote className="w-12 h-12 mx-auto mb-4 text-pink-300" />
              <p>故事正在书写中...</p>
            </div>
          ) : (
            <div className="relative">
              {/* 时间线 */}
              <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-pink-300 via-rose-300 to-orange-300 dark:from-pink-600 dark:via-rose-600 dark:to-orange-600" />
              
              <div className="space-y-12">
                {posts.map((post, index) => (
                  <div 
                    key={post.id} 
                    className={`relative flex items-start gap-6 ${
                      index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                    }`}
                  >
                    {/* 时间点 */}
                    <div className="absolute left-8 md:left-1/2 -translate-x-1/2 w-4 h-4 bg-white dark:bg-zinc-800 rounded-full border-4 border-pink-400 dark:border-pink-500 z-10" />
                    
                    {/* 内容卡片 */}
                    <div className={`ml-16 md:ml-0 md:w-[calc(50%-2rem)] ${
                      index % 2 === 0 ? 'md:pr-8' : 'md:pl-8'
                    }`}>
                      <div className="bg-white dark:bg-zinc-800 rounded-2xl p-6 shadow-lg shadow-pink-100/50 dark:shadow-zinc-900/50 border border-pink-50 dark:border-zinc-700 hover:shadow-xl hover:shadow-pink-200/30 dark:hover:shadow-pink-500/10 transition-shadow">
                        <time className="text-sm text-pink-500 dark:text-pink-400 font-medium">
                          {format(new Date(post.created_at), 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
                        </time>
                        <p className="mt-3 text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                          {post.content}
                        </p>
                        {post.image_url && (
                          <img
                            src={post.image_url}
                            alt=""
                            className="mt-4 rounded-xl max-h-64 w-full object-cover"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 留言区块 */}
      <section id="messages" className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center justify-center gap-3">
              <MessageCircle className="w-8 h-8 text-pink-400" />
              留言板
            </h2>
            <p className="text-gray-500 dark:text-gray-400">给我们留下你的祝福吧~</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* 留言展示 */}
            <div className="bg-white/70 dark:bg-zinc-800/70 rounded-3xl p-6 shadow-lg border border-pink-100 dark:border-zinc-700">
              <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
                <Heart className="w-4 h-4 text-pink-400" fill="currentColor" />
                留言 ({messages.length})
              </h3>
              
              <div className="h-80 overflow-y-auto space-y-4 pr-2">
                {messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-gray-400">
                    <p>还没有留言，来第一个吧~</p>
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div 
                      key={msg.id}
                      className={`flex gap-3 ${msg.is_owner ? 'flex-row-reverse' : ''}`}
                    >
                      <div 
                        className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                          msg.is_owner 
                            ? 'bg-gradient-to-br from-pink-400 to-rose-500 text-white'
                            : 'bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 text-purple-600 dark:text-purple-300'
                        }`}
                      >
                        {msg.is_owner ? '❤️' : msg.author_name.charAt(0)}
                      </div>
                      <div className={`max-w-[75%] ${msg.is_owner ? 'text-right' : ''}`}>
                        {!msg.is_owner && (
                          <p className="text-xs text-gray-400 mb-1">{msg.author_name}</p>
                        )}
                        <div 
                          className={`rounded-2xl px-4 py-2.5 text-sm ${
                            msg.is_owner 
                              ? 'bg-gradient-to-r from-pink-400 to-rose-500 text-white rounded-tr-md'
                              : 'bg-gray-100 dark:bg-zinc-700 text-gray-700 dark:text-gray-300 rounded-tl-md'
                          }`}
                        >
                          {msg.content}
                        </div>
                        <p className="text-xs text-gray-300 dark:text-gray-500 mt-1">
                          {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true, locale: zhCN })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* 发送留言 */}
            <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-zinc-800 dark:to-zinc-800/50 rounded-3xl p-6 border border-pink-100 dark:border-zinc-700">
              <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
                <Send className="w-4 h-4 text-pink-400" />
                写留言
              </h3>
              
              <form onSubmit={sendMessage} className="space-y-4">
                <div>
                  <Input
                    placeholder="你的名字"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="bg-white dark:bg-zinc-700 border-pink-200 dark:border-zinc-600 focus:border-pink-400 focus:ring-pink-400"
                  />
                </div>
                <div>
                  <Textarea
                    placeholder="写下你想对我们说的话..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    rows={4}
                    className="bg-white dark:bg-zinc-700 border-pink-200 dark:border-zinc-600 focus:border-pink-400 focus:ring-pink-400 resize-none"
                  />
                </div>
                <Button 
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="w-full bg-gradient-to-r from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600 text-white gap-2"
                >
                  <Send className="w-4 h-4" />
                  {sending ? '发送中...' : '发送留言'}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="py-12 px-6 bg-gradient-to-r from-pink-100/50 via-rose-100/50 to-orange-100/50 dark:from-zinc-900 dark:to-zinc-900">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Heart className="w-6 h-6 text-pink-400 animate-pulse" fill="currentColor" />
          </div>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            感谢你的来访，愿你们的爱情也甜甜蜜蜜~
          </p>
          <div className="flex justify-center gap-6 text-sm text-gray-400">
            <button 
              onClick={() => scrollToSection('photos')}
              className="hover:text-pink-400 transition-colors"
            >
              照片墙
            </button>
            <button 
              onClick={() => scrollToSection('timeline')}
              className="hover:text-pink-400 transition-colors"
            >
              我们的故事
            </button>
            <a 
              href="/admin"
              className="hover:text-pink-400 transition-colors"
            >
              管理后台
            </a>
          </div>
        </div>
      </footer>

      {/* 添加浮动动画样式 */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .animate-float {
          animation: float 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
