'use client';

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Trash2, 
  Send, 
  Lock, 
  MessageCircle, 
  FileText,
  LogOut,
  RefreshCw
} from 'lucide-react';
import { useRouter } from 'next/navigation';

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

// 简单的管理密码（实际生产环境应该使用更安全的认证方式）
const ADMIN_PASSWORD = 'admin123';

export default function AdminPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // 动态相关
  const [posts, setPosts] = useState<Post[]>([]);
  const [newContent, setNewContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [posting, setPosting] = useState(false);

  // 消息相关
  const [messages, setMessages] = useState<Message[]>([]);
  const [replyContent, setReplyContent] = useState('');
  const [sending, setSending] = useState(false);

  const [loading, setLoading] = useState(false);

  // 检查是否已登录
  useEffect(() => {
    const auth = sessionStorage.getItem('admin_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  // 登录
  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      sessionStorage.setItem('admin_auth', 'true');
      setAuthError('');
    } else {
      setAuthError('密码错误，请重试');
    }
  };

  // 登出
  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('admin_auth');
  };

  // 获取数据
  const fetchData = async () => {
    setLoading(true);
    try {
      const [postsRes, messagesRes] = await Promise.all([
        fetch('/api/posts?limit=50'),
        fetch('/api/messages?limit=100'),
      ]);
      const postsJson = await postsRes.json();
      const messagesJson = await messagesRes.json();
      if (postsJson.data) setPosts(postsJson.data);
      if (messagesJson.data) setMessages(messagesJson.data);
    } catch (err) {
      console.error('获取数据失败:', err);
    }
    setLoading(false);
  };

  // 初始化数据
  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  // 发布动态
  const createPost = async () => {
    if (!newContent.trim()) return;
    setPosting(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newContent, image_url: imageUrl || null }),
      });
      const json = await res.json();
      if (json.data) {
        setPosts((prev) => [json.data, ...prev]);
        setNewContent('');
        setImageUrl('');
      }
    } catch (err) {
      console.error('发布失败:', err);
    }
    setPosting(false);
  };

  // 删除动态
  const deletePost = async (id: number) => {
    if (!confirm('确定要删除这条动态吗？')) return;
    try {
      const res = await fetch(`/api/posts?id=${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (json.success) {
        setPosts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (err) {
      console.error('删除失败:', err);
    }
  };

  // 发送回复
  const sendReply = async () => {
    if (!replyContent.trim()) return;
    setSending(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: replyContent,
          author_name: '站长',
          is_owner: true,
        }),
      });
      const json = await res.json();
      if (json.data) {
        setMessages((prev) => [...prev, json.data]);
        setReplyContent('');
      }
    } catch (err) {
      console.error('发送失败:', err);
    }
    setSending(false);
  };

  // 未登录状态
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <Lock className="h-6 w-6 text-slate-500" />
            </div>
            <CardTitle>管理后台</CardTitle>
            <CardDescription>请输入管理密码进入</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="password"
              placeholder="管理密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
            {authError && (
              <p className="text-sm text-red-500 text-center">{authError}</p>
            )}
            <Button className="w-full" onClick={handleLogin}>
              进入后台
            </Button>
            <Button 
              variant="ghost" 
              className="w-full" 
              onClick={() => router.push('/')}
            >
              返回首页
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 已登录状态
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-sm dark:bg-slate-950/80">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            管理后台
          </h1>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Button variant="outline" size="sm" onClick={() => router.push('/')}>
              查看网站
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              退出
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="posts" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="posts" className="gap-2">
              <FileText className="h-4 w-4" />
              动态管理
            </TabsTrigger>
            <TabsTrigger value="messages" className="gap-2">
              <MessageCircle className="h-4 w-4" />
              访客消息
            </TabsTrigger>
          </TabsList>

          {/* 动态管理 */}
          <TabsContent value="posts" className="space-y-6">
            {/* 发布新动态 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  发布新动态
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="分享你的日常..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  rows={4}
                />
                <Input
                  placeholder="图片链接（可选）"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
                <Button onClick={createPost} disabled={posting || !newContent.trim()}>
                  {posting ? '发布中...' : '发布动态'}
                </Button>
              </CardContent>
            </Card>

            {/* 动态列表 */}
            <Card>
              <CardHeader>
                <CardTitle>已发布的动态 ({posts.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px] pr-4">
                  {posts.length === 0 ? (
                    <p className="text-center text-slate-400 py-8">暂无动态</p>
                  ) : (
                    <div className="space-y-4">
                      {posts.map((post) => (
                        <div
                          key={post.id}
                          className="p-4 rounded-lg border bg-white dark:bg-slate-900 space-y-3"
                        >
                          <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                            {post.content}
                          </p>
                          {post.image_url && (
                            <img
                              src={post.image_url}
                              alt="配图"
                              className="rounded-lg max-h-48 object-cover"
                            />
                          )}
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-400">
                              {formatDistanceToNow(new Date(post.created_at), {
                                addSuffix: true,
                                locale: zhCN,
                              })}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => deletePost(post.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              删除
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 访客消息 */}
          <TabsContent value="messages" className="space-y-6">
            {/* 发送回复 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5" />
                  发送回复
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="作为站长回复访客..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  rows={3}
                />
                <Button onClick={sendReply} disabled={sending || !replyContent.trim()}>
                  {sending ? '发送中...' : '发送回复'}
                </Button>
              </CardContent>
            </Card>

            {/* 消息列表 */}
            <Card>
              <CardHeader>
                <CardTitle>消息记录 ({messages.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px] pr-4">
                  {messages.length === 0 ? (
                    <p className="text-center text-slate-400 py-8">暂无消息</p>
                  ) : (
                    <div className="space-y-3">
                      {messages.slice().reverse().map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-3 rounded-lg ${
                            msg.is_owner
                              ? 'bg-blue-50 dark:bg-blue-950 border border-blue-100 dark:border-blue-900'
                              : 'bg-slate-50 dark:bg-slate-900 border'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`text-xs font-medium ${
                                msg.is_owner
                                  ? 'text-blue-600 dark:text-blue-400'
                                  : 'text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {msg.is_owner ? '站长回复' : msg.author_name}
                            </span>
                            <span className="text-xs text-slate-400">
                              {formatDistanceToNow(new Date(msg.created_at), {
                                addSuffix: true,
                                locale: zhCN,
                              })}
                            </span>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                            {msg.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
