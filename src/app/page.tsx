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
  MessageCircle, 
  Camera,
  Calendar,
  ImageIcon,
  Users,
  Mail,
  Menu,
  X,
  ChevronDown,
  Sparkles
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

interface FloatingHeart {
  id: number;
  x: number;
  y: number;
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [sending, setSending] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 恋爱纪念日 - 2025年8月30日
  const anniversaryDate = new Date('2025-08-30');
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

  // 滚动监听
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['home', 'about', 'gallery', 'contact'];
      const scrollPosition = window.scrollY + window.innerHeight / 3;
      
      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 点击爱心效果
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // 检查是否点击的是按钮、链接、输入框等交互元素
      const isInteractive = 
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.closest('button') ||
        target.closest('a') ||
        target.closest('input') ||
        target.closest('textarea');
      
      if (!isInteractive) {
        const newHeart: FloatingHeart = {
          id: Date.now() + Math.random(),
          x: e.clientX,
          y: e.clientY,
        };
        
        setFloatingHearts(prev => [...prev, newHeart]);
        
        // 1秒后移除爱心
        setTimeout(() => {
          setFloatingHearts(prev => prev.filter(h => h.id !== newHeart.id));
        }, 1000);
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  // 消息滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 滚动到指定区块
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMenuOpen(false);
  };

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

  // 提取有图片的动态作为照片墙
  const photoPosts = posts.filter(p => p.image_url);

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      
      {/* 漂浮爱心效果 */}
      {floatingHearts.map(heart => (
        <div
          key={heart.id}
          className="fixed pointer-events-none z-[9999] animate-float-up"
          style={{
            left: heart.x - 20,
            top: heart.y - 20,
          }}
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="heartGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFB6C1" />
                <stop offset="50%" stopColor="#FF69B4" />
                <stop offset="100%" stopColor="#FF1493" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
            </defs>
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill="url(#heartGradient)"
              filter="url(#glow)"
            />
            {/* 高光效果 */}
            <ellipse cx="7" cy="8" rx="2" ry="1.5" fill="white" opacity="0.6" />
          </svg>
        </div>
      ))}

      {/* 顶部导航栏 */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-5xl">
        <div className="bg-white dark:bg-zinc-900 rounded-full border-2 border-zinc-900 dark:border-zinc-100 shadow-lg px-4 md:px-6 py-3 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shadow-md">
              <Heart className="w-5 h-5 text-white" fill="currentColor" />
            </div>
            <span className="hidden md:block font-bold text-lg">Our Love</span>
          </div>

          {/* 桌面导航菜单 */}
          <div className="hidden md:flex items-center gap-1">
            <button
              onClick={() => scrollToSection('home')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeSection === 'home' 
                  ? 'bg-zinc-900 text-white' 
                  : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              首页
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeSection === 'about' 
                  ? 'bg-zinc-900 text-white' 
                  : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              关于我们
            </button>
            <button
              onClick={() => scrollToSection('gallery')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeSection === 'gallery' 
                  ? 'bg-zinc-900 text-white' 
                  : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              相册
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeSection === 'contact' 
                  ? 'bg-zinc-900 text-white' 
                  : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`}
            >
              留言
            </button>
          </div>

          {/* 右侧按钮 */}
          <div className="flex items-center gap-2">
            <a href="/admin" className="hidden md:flex">
              <Button 
                variant="outline" 
                size="sm"
                className="rounded-full border-2 border-zinc-900 dark:border-zinc-100"
              >
                管理
              </Button>
            </a>
            
            {/* 移动端菜单按钮 */}
            <button 
              className="md:hidden p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* 移动端菜单 */}
        {isMenuOpen && (
          <div className="md:hidden mt-2 bg-white dark:bg-zinc-900 rounded-2xl border-2 border-zinc-900 dark:border-zinc-100 shadow-lg p-4 space-y-2">
            <button
              onClick={() => scrollToSection('home')}
              className="w-full text-left px-4 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              首页
            </button>
            <button
              onClick={() => scrollToSection('about')}
              className="w-full text-left px-4 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              关于我们
            </button>
            <button
              onClick={() => scrollToSection('gallery')}
              className="w-full text-left px-4 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              相册
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="w-full text-left px-4 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              留言
            </button>
            <Separator />
            <a href="/admin" className="block px-4 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800">
              管理后台
            </a>
          </div>
        )}
      </nav>

      {/* Hero 区块 - 首页 */}
      <section id="home" className="min-h-screen flex items-center pt-24 pb-12 px-6">
        <div className="max-w-6xl mx-auto w-full">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* 左侧文字区 */}
            <div className="order-2 lg:order-1">
              <div className="space-y-4">
                <p className="text-zinc-500 dark:text-zinc-400 text-lg">欢迎来到</p>
                
                {/* 名字高亮显示 */}
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                  <span className="inline-block bg-pink-400 text-white px-3 py-1 rounded-lg mb-2">我们</span>
                  <br />
                  <span className="inline-block bg-blue-400 text-white px-3 py-1 rounded-lg">的小站</span>
                </h1>
                
                <p className="text-zinc-600 dark:text-zinc-300 text-lg md:text-xl leading-relaxed">
                  记录爱情的每一个美好瞬间
                  <br />
                  分享生活中的点点滴滴
                </p>

                {/* 恋爱天数 */}
                <div className="inline-flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 px-4 py-2 rounded-full">
                  <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
                  <span className="text-zinc-700 dark:text-zinc-300">
                    在一起 <span className="font-bold text-pink-500 text-xl">{daysTogether}</span> 天
                  </span>
                  <Sparkles className="w-4 h-4 text-amber-400" />
                </div>
              </div>

              {/* 按钮组 */}
              <div className="flex flex-wrap gap-4 mt-8">
                <button 
                  onClick={() => scrollToSection('contact')}
                  className="px-6 py-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-full font-medium hover:scale-105 transition-transform shadow-lg"
                >
                  给我们留言
                </button>
                <button 
                  onClick={() => scrollToSection('gallery')}
                  className="px-6 py-3 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 rounded-full font-medium border-2 border-zinc-900 dark:border-zinc-100 hover:scale-105 transition-transform"
                >
                  浏览相册
                </button>
              </div>
            </div>

            {/* 右侧图片区 */}
            <div className="order-1 lg:order-2 flex justify-center">
              <div className="relative">
                {/* 装饰背景 */}
                <div className="absolute -top-4 -right-4 w-full h-full bg-pink-200 dark:bg-pink-900/30 rounded-3xl" />
                <div className="absolute -bottom-4 -left-4 w-3/4 h-3/4 bg-blue-200 dark:bg-blue-900/30 rounded-3xl" />
                
                {/* 双人头像 */}
                <div className="relative bg-gradient-to-br from-pink-100 to-blue-100 dark:from-pink-900/30 dark:to-blue-900/30 rounded-3xl p-6 border-2 border-zinc-900 dark:border-zinc-100">
                  <div className="flex items-center justify-center gap-4">
                    <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-white dark:border-zinc-800 shadow-xl">
                      <img src="/photo1.jpg" alt="她" className="w-full h-full object-cover" />
                    </div>
                    <div className="relative">
                      <Heart className="w-8 h-8 md:w-10 md:h-10 text-pink-500 animate-pulse" fill="currentColor" />
                    </div>
                    <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-white dark:border-zinc-800 shadow-xl">
                      <img src="/photo2.jpg" alt="他" className="w-full h-full object-cover" />
                    </div>
                  </div>
                  
                  {/* 装饰元素 */}
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-300 rounded-full flex items-center justify-center text-sm">
                    ✨
                  </div>
                  <div className="absolute -bottom-2 -left-2 w-8 h-8 bg-pink-300 rounded-full flex items-center justify-center text-sm">
                    💕
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 关于我们区块 */}
      <section id="about" className="py-20 px-6 bg-zinc-50 dark:bg-zinc-900">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="inline-block bg-pink-400 text-white px-4 py-1 rounded-lg mr-2">关于</span>
              <span className="inline-block bg-blue-400 text-white px-4 py-1 rounded-lg">我们</span>
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400">我们的故事开始啦</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* 她的信息 */}
            <div className="bg-white dark:bg-zinc-800 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 p-6 hover:border-pink-400 transition-colors">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-pink-400">
                  <img src="/photo1.jpg" alt="她" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">关于她</h3>
                  <p className="text-zinc-500 text-sm">可爱、温柔、美丽</p>
                </div>
              </div>
              <p className="text-zinc-600 dark:text-zinc-300">
                要一直听老公的话（老公写的网站，老公说的算）
              </p>
            </div>

            {/* 他的信息 */}
            <div className="bg-white dark:bg-zinc-800 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 p-6 hover:border-blue-400 transition-colors">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-blue-400">
                  <img src="/photo2.jpg" alt="他" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">关于他</h3>
                  <p className="text-zinc-500 text-sm">...无...</p>
                </div>
              </div>
              <p className="text-zinc-600 dark:text-zinc-300">
                我才是老大，嘿嘿
              </p>
            </div>
          </div>

          {/* 我们的故事 */}
          <div className="mt-12 bg-white dark:bg-zinc-800 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 p-6">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
              我们的故事
            </h3>
            <p className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
              2025年8月30日，我们正式在一起啦。
            </p>
          </div>
        </div>
      </section>

      {/* 相册区块 */}
      <section id="gallery" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="inline-block bg-rose-400 text-white px-6 py-1 rounded-lg">相册</span>
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400">记录我们的美好时光</p>
          </div>

          {photoPosts.length === 0 ? (
            <div className="text-center py-16 bg-zinc-50 dark:bg-zinc-900 rounded-2xl border-2 border-dashed border-zinc-300 dark:border-zinc-700">
              <ImageIcon className="w-16 h-16 mx-auto text-zinc-300 dark:text-zinc-600 mb-4" />
              <p className="text-zinc-400">还没有照片哦</p>
              <p className="text-sm text-zinc-300 dark:text-zinc-600 mt-2">去后台添加你们的照片吧~</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {photoPosts.map((post, index) => (
                <Dialog key={post.id}>
                  <DialogTrigger asChild>
                    <div 
                      className={`relative group cursor-pointer overflow-hidden rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 hover:border-pink-400 transition-colors bg-zinc-100 dark:bg-zinc-800 ${
                        index === 0 ? 'md:col-span-2 md:row-span-2' : ''
                      }`}
                    >
                      <img
                        src={post.image_url!}
                        alt={post.content}
                        className={`w-full transition-transform duration-500 group-hover:scale-105 ${
                          index === 0 ? 'h-64 md:h-96' : 'h-48 md:h-56'
                        } object-contain`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <p className="text-white text-sm line-clamp-2">{post.content}</p>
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

      {/* 留言区块 */}
      <section id="contact" className="py-20 px-6 bg-zinc-50 dark:bg-zinc-900">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="inline-block bg-violet-400 text-white px-4 py-1 rounded-lg mr-2">给我们</span>
              <span className="inline-block bg-pink-400 text-white px-4 py-1 rounded-lg">留言</span>
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400">期待听到你的声音</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* 留言列表 */}
            <div className="bg-white dark:bg-zinc-800 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-pink-500" />
                留言板 ({messages.length})
              </h3>
              
              <div className="h-64 overflow-y-auto space-y-3 pr-2">
                {messages.length === 0 ? (
                  <p className="text-center text-zinc-400 py-8">还没有留言，来第一个吧~</p>
                ) : (
                  messages.map((msg) => (
                    <div 
                      key={msg.id}
                      className={`flex gap-2 ${msg.is_owner ? 'flex-row-reverse' : ''}`}
                    >
                      <div 
                        className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                          msg.is_owner 
                            ? 'bg-gradient-to-br from-pink-400 to-rose-500 text-white'
                            : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300'
                        }`}
                      >
                        {msg.is_owner ? '❤️' : msg.author_name.charAt(0)}
                      </div>
                      <div className={`max-w-[80%] ${msg.is_owner ? 'text-right' : ''}`}>
                        {!msg.is_owner && (
                          <p className="text-xs text-zinc-400 mb-1">{msg.author_name}</p>
                        )}
                        <div 
                          className={`rounded-xl px-3 py-2 text-sm ${
                            msg.is_owner 
                              ? 'bg-gradient-to-r from-pink-400 to-rose-500 text-white'
                              : 'bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          {msg.content}
                        </div>
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* 发送表单 */}
            <div className="bg-white dark:bg-zinc-800 rounded-2xl border-2 border-zinc-200 dark:border-zinc-700 p-6">
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Send className="w-5 h-5 text-blue-500" />
                写留言
              </h3>
              
              <form onSubmit={sendMessage} className="space-y-4">
                <Input
                  placeholder="你的名字"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="border-2 border-zinc-200 dark:border-zinc-700 rounded-xl"
                />
                <Textarea
                  placeholder="写下你想说的话..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  rows={4}
                  className="border-2 border-zinc-200 dark:border-zinc-700 rounded-xl resize-none"
                />
                <Button 
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="w-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl py-6"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {sending ? '发送中...' : '发送留言'}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="py-8 px-6 border-t border-zinc-200 dark:border-zinc-800">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-pink-500" fill="currentColor" />
          </div>
          <p className="text-zinc-500 text-sm mb-4">感谢你的来访</p>
          <div className="flex justify-center gap-4 text-sm text-zinc-400">
            <button onClick={() => scrollToSection('home')} className="hover:text-pink-500 transition-colors">首页</button>
            <button onClick={() => scrollToSection('about')} className="hover:text-pink-500 transition-colors">关于</button>
            <button onClick={() => scrollToSection('gallery')} className="hover:text-pink-500 transition-colors">相册</button>
            <button onClick={() => scrollToSection('contact')} className="hover:text-pink-500 transition-colors">留言</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Separator() {
  return <div className="h-px bg-zinc-200 dark:bg-zinc-700 my-2" />;
}
