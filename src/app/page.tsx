'use client';

import { useState, useEffect, useRef } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { MessageCircle, Send, Image as ImageIcon, Calendar, User, RefreshCw } from 'lucide-react';

interface Post {
  id: number;
  content: string;
  image_url: string | null;
  created_at: string;
  updated_at: string | null;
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
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
      const res = await fetch('/api/messages?limit=100');
      const json = await res.json();
      if (json.data) setMessages(json.data);
    } catch (err) {
      console.error('获取消息失败:', err);
    }
  };

  // 初始化
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([fetchPosts(), fetchMessages()]);
      setLoading(false);
    };
    init();
  }, []);

  // 滚动到底部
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

  // 刷新数据
  const refresh = async () => {
    setLoading(true);
    await Promise.all([fetchPosts(), fetchMessages()]);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-sm dark:bg-slate-950/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            我的小站
          </h1>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={refresh} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <a href="/admin">
              <Button variant="outline" size="sm">
                管理后台
              </Button>
            </a>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* 左侧：动态列表 */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-slate-500" />
              <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
                日常动态
              </h2>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-8 w-8 animate-spin text-slate-400" />
              </div>
            ) : posts.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12 text-slate-400">
                  <Calendar className="h-12 w-12 mb-4" />
                  <p>暂无动态，敬请期待~</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {posts.map((post) => (
                  <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {post.content}
                      </p>
                      {post.image_url && (
                        <div className="mt-4 rounded-lg overflow-hidden">
                          <img
                            src={post.image_url}
                            alt="动态图片"
                            className="w-full max-h-96 object-cover"
                          />
                        </div>
                      )}
                      <p className="mt-4 text-sm text-slate-400">
                        {formatDistanceToNow(new Date(post.created_at), {
                          addSuffix: true,
                          locale: zhCN,
                        })}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* 右侧：聊天面板 */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 h-[calc(100vh-8rem)] flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-blue-500" />
                  <CardTitle className="text-lg">访客留言</CardTitle>
                </div>
              </CardHeader>
              <Separator />
              
              {/* 消息列表 */}
              <ScrollArea className="flex-1 p-4">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                    <MessageCircle className="h-8 w-8 mb-2" />
                    <p className="text-sm">暂无消息，来打个招呼吧~</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex gap-2 ${
                          msg.is_owner ? 'flex-row-reverse' : ''
                        }`}
                      >
                        <div
                          className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                            msg.is_owner
                              ? 'bg-blue-500 text-white'
                              : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {msg.is_owner ? '主' : msg.author_name.charAt(0)}
                        </div>
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2 ${
                            msg.is_owner
                              ? 'bg-blue-500 text-white rounded-tr-sm'
                              : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 rounded-tl-sm'
                          }`}
                        >
                          {!msg.is_owner && (
                            <p className="text-xs text-slate-400 mb-1">
                              {msg.author_name}
                            </p>
                          )}
                          <p className="text-sm whitespace-pre-wrap break-words">
                            {msg.content}
                          </p>
                          <p
                            className={`text-xs mt-1 ${
                              msg.is_owner ? 'text-blue-100' : 'text-slate-400'
                            }`}
                          >
                            {formatDistanceToNow(new Date(msg.created_at), {
                              addSuffix: true,
                              locale: zhCN,
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </ScrollArea>

              {/* 输入区域 */}
              <div className="border-t p-4 space-y-3">
                <Input
                  placeholder="你的昵称（可选）"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="h-9"
                />
                <form onSubmit={sendMessage} className="flex gap-2">
                  <Input
                    placeholder="说点什么..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1"
                    disabled={sending}
                  />
                  <Button type="submit" size="icon" disabled={sending || !newMessage.trim()}>
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* 底部 */}
      <footer className="border-t py-8 text-center text-sm text-slate-400">
        <p>欢迎来到我的小站，期待与你交流~</p>
      </footer>
    </div>
  );
}
