'use client';

import { useState, useEffect, useRef } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Send, 
  ChevronDown, 
  MessageCircle, 
  PenLine, 
  MapPin,
  Sparkles,
  ArrowUpRight,
  Menu,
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
  const [activeSection, setActiveSection] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sections = ['home', 'about', 'posts', 'chat'];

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

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">
      {/* 导航栏 */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-900">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <button 
            onClick={() => scrollToSection('home')}
            className="text-lg font-medium tracking-tight hover:text-zinc-600 dark:hover:text-zinc-400 transition-colors"
          >
            MyPlanet
          </button>
          
          {/* 桌面导航 */}
          <div className="hidden md:flex items-center gap-8">
            {sections.map((section) => (
              <button
                key={section}
                onClick={() => scrollToSection(section)}
                className={`text-sm transition-colors ${
                  activeSection === section 
                    ? 'text-zinc-900 dark:text-zinc-100' 
                    : 'text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300'
                }`}
              >
                {section === 'home' ? '首页' : 
                 section === 'about' ? '关于' : 
                 section === 'posts' ? '动态' : '留言'}
              </button>
            ))}
            <a href="/admin">
              <Button variant="outline" size="sm" className="gap-2">
                <PenLine className="h-3 w-3" />
                管理
              </Button>
            </a>
          </div>

          {/* 移动端菜单按钮 */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* 移动端菜单 */}
        {isMenuOpen && (
          <div className="md:hidden bg-white dark:bg-zinc-950 border-b border-zinc-100 dark:border-zinc-900">
            <div className="px-6 py-4 space-y-4">
              {sections.map((section) => (
                <button
                  key={section}
                  onClick={() => scrollToSection(section)}
                  className={`block text-sm ${
                    activeSection === section 
                      ? 'text-zinc-900 dark:text-zinc-100' 
                      : 'text-zinc-400'
                  }`}
                >
                  {section === 'home' ? '首页' : 
                   section === 'about' ? '关于' : 
                   section === 'posts' ? '动态' : '留言'}
                </button>
              ))}
              <a href="/admin" className="block text-sm text-zinc-400">管理后台</a>
            </div>
          </div>
        )}
      </nav>

      {/* Hero 区块 */}
      <section id="home" className="min-h-screen flex items-center justify-center pt-16 px-6">
        <div className="max-w-4xl text-center">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-6">
            <span className="bg-gradient-to-r from-zinc-900 via-zinc-600 to-zinc-900 dark:from-zinc-100 dark:via-zinc-400 dark:to-zinc-100 bg-clip-text text-transparent">
              你好，世界
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-zinc-500 dark:text-zinc-400 mb-4">
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              创作者 · 分享者 · 梦想家
            </span>
          </p>
          <p className="text-lg text-zinc-400 dark:text-zinc-500 mb-8 flex items-center justify-center gap-2">
            <MapPin className="h-4 w-4" />
            在这里记录生活，分享点滴
          </p>
          
          <button 
            onClick={() => scrollToSection('posts')}
            className="animate-bounce mt-12 inline-flex flex-col items-center gap-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
          >
            <span className="text-sm">探索更多</span>
            <ChevronDown className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* 关于区块 */}
      <section id="about" className="min-h-screen flex items-center py-24 px-6 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 tracking-tight">
            关于这个小站
          </h2>
          
          <div className="space-y-8 text-lg md:text-xl leading-relaxed text-zinc-600 dark:text-zinc-400">
            <p>
              欢迎来到我的个人空间。这里是我<span className="text-zinc-900 dark:text-zinc-100 font-medium">记录生活、分享想法</span>的地方。
            </p>
            <p>
              我会在这里发布日常动态，分享生活中的<span className="text-zinc-900 dark:text-zinc-100 font-medium">美好瞬间</span>和<span className="text-zinc-900 dark:text-zinc-100 font-medium">有趣发现</span>。
            </p>
            <p>
              如果你想和我交流，可以在留言区给我留言，我会<span className="text-zinc-900 dark:text-zinc-100 font-medium">认真回复每一条消息</span>。
            </p>
            <p>
              感谢你的来访，希望你能在这里找到一些<span className="text-zinc-900 dark:text-zinc-100 font-medium">有趣的内容</span>。
            </p>
          </div>

          <div className="mt-16 flex flex-wrap gap-4">
            <div className="px-6 py-3 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm">
              生活记录
            </div>
            <div className="px-6 py-3 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm">
              随想随写
            </div>
            <div className="px-6 py-3 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm">
              分享交流
            </div>
            <div className="px-6 py-3 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm">
              真实表达
            </div>
          </div>
        </div>
      </section>

      {/* 动态区块 */}
      <section id="posts" className="min-h-screen py-24 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 tracking-tight">
            日常动态
          </h2>
          
          {posts.length === 0 ? (
            <div className="text-center py-20 text-zinc-400">
              <p className="text-lg">暂无动态</p>
              <p className="text-sm mt-2">敬请期待更多内容~</p>
            </div>
          ) : (
            <div className="space-y-8">
              {posts.map((post) => (
                <article 
                  key={post.id}
                  className="group relative pl-8 before:absolute before:left-0 before:top-2 before:w-3 before:h-3 before:rounded-full before:bg-zinc-300 dark:before:bg-zinc-700"
                >
                  <div className="absolute left-[5px] top-5 w-px h-full bg-zinc-200 dark:bg-zinc-800 -translate-y-3" />
                  
                  <time className="text-sm text-zinc-400 dark:text-zinc-500 block mb-2">
                    {formatDistanceToNow(new Date(post.created_at), {
                      addSuffix: true,
                      locale: zhCN,
                    })}
                  </time>
                  
                  <p className="text-lg text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed">
                    {post.content}
                  </p>
                  
                  {post.image_url && (
                    <div className="mt-4 rounded-xl overflow-hidden">
                      <img
                        src={post.image_url}
                        alt="动态配图"
                        className="w-full max-h-96 object-cover hover:scale-[1.02] transition-transform duration-300"
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 留言区块 */}
      <section id="chat" className="min-h-screen py-24 px-6 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
            留个言吧
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mb-12">
            有任何想法或建议，欢迎告诉我
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            {/* 消息列表 */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-zinc-400" />
                <span className="font-medium">留言板</span>
              </div>
              
              <ScrollArea className="h-80 p-4">
                {messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-zinc-400 text-sm">
                    还没有留言，来第一个吧~
                  </div>
                ) : (
                  <div className="space-y-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-3 ${msg.is_owner ? 'flex-row-reverse' : ''}`}
                      >
                        <div
                          className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                            msg.is_owner
                              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                          }`}
                        >
                          {msg.is_owner ? '主' : msg.author_name.charAt(0)}
                        </div>
                        <div className={`max-w-[75%] ${msg.is_owner ? 'text-right' : ''}`}>
                          {!msg.is_owner && (
                            <p className="text-xs text-zinc-400 mb-1">{msg.author_name}</p>
                          )}
                          <div
                            className={`rounded-2xl px-4 py-2 text-sm ${
                              msg.is_owner
                                ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-tr-md'
                                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-tl-md'
                            }`}
                          >
                            {msg.content}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </ScrollArea>
            </div>

            {/* 发送表单 */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-6">
              <form onSubmit={sendMessage} className="space-y-4">
                <div>
                  <label className="text-sm text-zinc-500 dark:text-zinc-400 block mb-2">
                    你的昵称
                  </label>
                  <Input
                    placeholder="匿名访客"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700"
                  />
                </div>
                <div>
                  <label className="text-sm text-zinc-500 dark:text-zinc-400 block mb-2">
                    留言内容
                  </label>
                  <Textarea
                    placeholder="说点什么..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    rows={4}
                    className="bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 resize-none"
                  />
                </div>
                <Button 
                  type="submit" 
                  disabled={sending || !newMessage.trim()}
                  className="w-full gap-2"
                >
                  <Send className="h-4 w-4" />
                  {sending ? '发送中...' : '发送留言'}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="py-12 px-6 border-t border-zinc-100 dark:border-zinc-900">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-zinc-400 dark:text-zinc-500 text-sm">
            感谢来访，期待与你再次相遇
          </p>
          <div className="mt-4 flex justify-center gap-6 text-sm text-zinc-400">
            <button 
              onClick={() => scrollToSection('home')}
              className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
            >
              返回顶部
            </button>
            <a 
              href="/admin"
              className="inline-flex items-center gap-1 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
            >
              管理后台
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>

      {/* 侧边导航指示器 */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 hidden lg:flex flex-col gap-3">
        {sections.map((section) => (
          <button
            key={section}
            onClick={() => scrollToSection(section)}
            className={`w-2 h-2 rounded-full transition-all ${
              activeSection === section 
                ? 'bg-zinc-900 dark:bg-zinc-100 scale-150' 
                : 'bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400 dark:hover:bg-zinc-500'
            }`}
            title={section}
          />
        ))}
      </div>
    </div>
  );
}
