'use client';

import { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Trash2, 
  Send, 
  Lock, 
  MessageCircle, 
  FileText,
  LogOut,
  RefreshCw,
  Heart,
  Camera,
  Link2,
  Upload,
  Loader2,
  Pencil,
  X,
  Check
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
  const [uploading, setUploading] = useState(false);
  
  // 编辑相关
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState('');
  const [editingImageUrl, setEditingImageUrl] = useState('');
  const [saving, setSaving] = useState(false);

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

  // 处理文件上传
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const json = await res.json();
      if (json.success && json.url) {
        setImageUrl(json.url);
      } else {
        alert(json.error || '上传失败');
      }
    } catch (err) {
      console.error('上传失败:', err);
      alert('上传失败，请重试');
    }
    setUploading(false);
    // 清空文件输入
    e.target.value = '';
  };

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

  // 开始编辑
  const startEdit = (post: Post) => {
    setEditingId(post.id);
    setEditingContent(post.content);
    setEditingImageUrl(post.image_url || '');
  };

  // 取消编辑
  const cancelEdit = () => {
    setEditingId(null);
    setEditingContent('');
    setEditingImageUrl('');
  };

  // 保存编辑
  const saveEdit = async (id: number) => {
    if (!editingContent.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id, 
          content: editingContent, 
          image_url: editingImageUrl || null 
        }),
      });
      const json = await res.json();
      if (json.data) {
        setPosts((prev) => 
          prev.map((p) => (p.id === id ? json.data : p))
        );
        setEditingId(null);
        setEditingContent('');
        setEditingImageUrl('');
      }
    } catch (err) {
      console.error('更新失败:', err);
      alert('更新失败，请重试');
    }
    setSaving(false);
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
          author_name: '我们',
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
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50 dark:from-zinc-950 dark:to-zinc-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-pink-100 dark:border-zinc-700 shadow-xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-gradient-to-br from-pink-100 to-rose-100 dark:from-zinc-800 dark:to-zinc-700 flex items-center justify-center">
              <Heart className="h-7 w-7 text-pink-400" fill="currentColor" />
            </div>
            <CardTitle className="text-xl">管理后台</CardTitle>
            <CardDescription>请输入管理密码进入</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="password"
              placeholder="管理密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className="border-pink-200 dark:border-zinc-600 focus:border-pink-400 focus:ring-pink-400"
            />
            {authError && (
              <p className="text-sm text-rose-500 text-center">{authError}</p>
            )}
            <Button 
              className="w-full bg-gradient-to-r from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600" 
              onClick={handleLogin}
            >
              进入后台
            </Button>
            <Button 
              variant="ghost" 
              className="w-full text-gray-500" 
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
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-orange-50 dark:from-zinc-950 dark:to-zinc-900">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 border-b border-pink-100 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Heart className="w-5 h-5 text-pink-400" fill="currentColor" />
            管理后台
          </h1>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Button variant="outline" size="sm" onClick={() => router.push('/')} className="border-pink-200 text-pink-600 hover:bg-pink-50">
              查看网站
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-gray-500">
              <LogOut className="h-4 w-4 mr-1" />
              退出
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="posts" className="space-y-6">
          <TabsList className="bg-white/70 dark:bg-zinc-800/70 border border-pink-100 dark:border-zinc-700">
            <TabsTrigger value="posts" className="gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-400 data-[state=active]:to-rose-500 data-[state=active]:text-white">
              <Camera className="h-4 w-4" />
              发布动态
            </TabsTrigger>
            <TabsTrigger value="messages" className="gap-2 data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-400 data-[state=active]:to-rose-500 data-[state=active]:text-white">
              <MessageCircle className="h-4 w-4" />
              留言管理
            </TabsTrigger>
          </TabsList>

          {/* 动态管理 */}
          <TabsContent value="posts" className="space-y-6">
            {/* 发布新动态 */}
            <Card className="border-pink-100 dark:border-zinc-700 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-pink-400" />
                  发布新动态
                </CardTitle>
                <CardDescription>记录你们的美好瞬间</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="写下你们的故事..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  rows={4}
                  className="border-pink-200 dark:border-zinc-600 focus:border-pink-400 focus:ring-pink-400"
                />
                
                {/* 图片上传区域 */}
                <div className="space-y-3">
                  <div className="flex gap-2">
                    {/* 本地上传按钮 */}
                    <label className="flex items-center gap-2 px-4 py-2 bg-pink-50 dark:bg-zinc-800 text-pink-600 dark:text-pink-400 rounded-lg cursor-pointer hover:bg-pink-100 dark:hover:bg-zinc-700 transition-colors border border-pink-200 dark:border-zinc-600">
                      {uploading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      <span>{uploading ? '上传中...' : '本地上传'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp"
                        className="hidden"
                        onChange={handleFileUpload}
                        disabled={uploading}
                      />
                    </label>
                    
                    {/* 或者 */}
                    <span className="text-zinc-400 self-center">或</span>
                    
                    {/* 链接输入 */}
                    <div className="flex-1 flex items-center gap-2">
                      <Link2 className="w-4 h-4 text-pink-400" />
                      <Input
                        placeholder="粘贴图片链接"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="flex-1 border-pink-200 dark:border-zinc-600 focus:border-pink-400 focus:ring-pink-400"
                      />
                    </div>
                  </div>
                  
                  {/* 图片预览 */}
                  {imageUrl && (
                    <div className="relative inline-block">
                      <img 
                        src={imageUrl} 
                        alt="预览" 
                        className="max-h-48 rounded-lg border border-pink-100 dark:border-zinc-700" 
                      />
                      <button
                        onClick={() => setImageUrl('')}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  )}
                </div>
                
                <Button 
                  onClick={createPost} 
                  disabled={posting || !newContent.trim()}
                  className="bg-gradient-to-r from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600"
                >
                  {posting ? '发布中...' : '发布动态'}
                </Button>
              </CardContent>
            </Card>

            {/* 动态列表 */}
            <Card className="border-pink-100 dark:border-zinc-700 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-pink-400" />
                  已发布的动态 ({posts.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px] pr-4">
                  {posts.length === 0 ? (
                    <p className="text-center text-gray-400 py-8">暂无动态</p>
                  ) : (
                    <div className="space-y-4">
                      {posts.map((post) => (
                        <div
                          key={post.id}
                          className="p-4 rounded-xl border border-pink-100 dark:border-zinc-700 bg-white/50 dark:bg-zinc-800/50 space-y-3"
                        >
                          {/* 编辑模式 */}
                          {editingId === post.id ? (
                            <>
                              <Textarea
                                value={editingContent}
                                onChange={(e) => setEditingContent(e.target.value)}
                                rows={3}
                                className="border-pink-200 dark:border-zinc-600"
                                placeholder="修改内容..."
                              />
                              <div className="flex gap-2 items-center">
                                <Link2 className="w-4 h-4 text-pink-400" />
                                <Input
                                  value={editingImageUrl}
                                  onChange={(e) => setEditingImageUrl(e.target.value)}
                                  placeholder="图片链接（可选）"
                                  className="flex-1 border-pink-200 dark:border-zinc-600"
                                />
                              </div>
                              {editingImageUrl && (
                                <img
                                  src={editingImageUrl}
                                  alt="预览"
                                  className="rounded-lg max-h-32 object-contain"
                                />
                              )}
                              <div className="flex gap-2 justify-end">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={cancelEdit}
                                  disabled={saving}
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  取消
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => saveEdit(post.id)}
                                  disabled={saving || !editingContent.trim()}
                                  className="bg-pink-500 hover:bg-pink-600"
                                >
                                  {saving ? (
                                    <Loader2 className="h-4 w-4 animate-spin mr-1" />
                                  ) : (
                                    <Check className="h-4 w-4 mr-1" />
                                  )}
                                  保存
                                </Button>
                              </div>
                            </>
                          ) : (
                            <>
                              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                {post.content}
                              </p>
                              {post.image_url && (
                                <img
                                  src={post.image_url}
                                  alt="配图"
                                  className="rounded-lg max-h-40 object-contain"
                                />
                              )}
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-400">
                                  {formatDistanceToNow(new Date(post.created_at), {
                                    addSuffix: true,
                                    locale: zhCN,
                                  })}
                                </span>
                                <div className="flex gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-blue-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                    onClick={() => startEdit(post)}
                                  >
                                    <Pencil className="h-4 w-4 mr-1" />
                                    编辑
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950"
                                    onClick={() => deletePost(post.id)}
                                  >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    删除
                                  </Button>
                                </div>
                              </div>
                            </>
                          )}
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
            <Card className="border-pink-100 dark:border-zinc-700 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Send className="h-5 w-5 text-pink-400" />
                  回复留言
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="回复访客的留言..."
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  rows={3}
                  className="border-pink-200 dark:border-zinc-600 focus:border-pink-400 focus:ring-pink-400"
                />
                <Button 
                  onClick={sendReply} 
                  disabled={sending || !replyContent.trim()}
                  className="bg-gradient-to-r from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600"
                >
                  {sending ? '发送中...' : '发送回复'}
                </Button>
              </CardContent>
            </Card>

            {/* 消息列表 */}
            <Card className="border-pink-100 dark:border-zinc-700 shadow-lg">
              <CardHeader>
                <CardTitle>留言记录 ({messages.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px] pr-4">
                  {messages.length === 0 ? (
                    <p className="text-center text-gray-400 py-8">暂无留言</p>
                  ) : (
                    <div className="space-y-3">
                      {messages.slice().reverse().map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-4 rounded-xl ${
                            msg.is_owner
                              ? 'bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-950/30 dark:to-rose-950/30 border border-pink-100 dark:border-pink-900'
                              : 'bg-white/50 dark:bg-zinc-800/50 border border-pink-50 dark:border-zinc-700'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <span
                              className={`text-xs font-medium ${
                                msg.is_owner
                                  ? 'text-pink-600 dark:text-pink-400'
                                  : 'text-gray-600 dark:text-gray-400'
                              }`}
                            >
                              {msg.is_owner ? '❤️ 我们的回复' : msg.author_name}
                            </span>
                            <span className="text-xs text-gray-400">
                              {formatDistanceToNow(new Date(msg.created_at), {
                                addSuffix: true,
                                locale: zhCN,
                              })}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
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
