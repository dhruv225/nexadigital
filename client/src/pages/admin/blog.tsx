import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2, BookOpen, Search, Eye, EyeOff, Calendar } from "lucide-react";
import type { BlogPost, InsertBlogPost } from "@shared/schema";
import { format } from "date-fns";

function slugify(text: string) {
  return text.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

const emptyForm: InsertBlogPost = {
  title: "",
  slug: "",
  content: "",
  excerpt: "",
  featuredImage: "",
  metaTitle: "",
  metaDescription: "",
  metaKeywords: "",
  isPublished: true,
};

export default function AdminBlog() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<InsertBlogPost>(emptyForm);
  const [uploading, setUploading] = useState(false);

  const { data: posts = [], isLoading } = useQuery<BlogPost[]>({ queryKey: ["/api/blog"] });

  const createMutation = useMutation({
    mutationFn: (data: InsertBlogPost) => apiRequest("POST", "/api/blog", data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/blog"] }); toast({ title: "Post created!" }); setDialogOpen(false); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<InsertBlogPost> }) => apiRequest("PUT", `/api/blog/${id}`, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/blog"] }); toast({ title: "Post updated!" }); setDialogOpen(false); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/blog/${id}`, {}),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/blog"] }); toast({ title: "Post deleted" }); setDeleteId(null); },
  });

  const openCreate = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (p: BlogPost) => {
    setEditing(p);
    setForm({
      title: p.title,
      slug: p.slug,
      content: p.content,
      excerpt: p.excerpt,
      featuredImage: p.featuredImage,
      metaTitle: p.metaTitle || "",
      metaDescription: p.metaDescription || "",
      metaKeywords: p.metaKeywords || "",
      isPublished: p.isPublished,
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing.id, data: form });
    else createMutation.mutate(form);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      setUploading(true);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Upload failed");
      }
      const json = await res.json() as { url: string };
      setForm(f => ({ ...f, featuredImage: json.url }));
      toast({ title: "Image uploaded", description: "Featured image updated." });
    } catch (err: any) {
      toast({ title: "Upload error", description: err.message || "Failed to upload image", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const filtered = posts.filter(p => p.title.toLowerCase().includes(search.toLowerCase()));
  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Blog Posts</h1>
          <p className="text-sm text-muted-foreground mt-1">Create and manage your blog content</p>
        </div>
        <Button onClick={openCreate} data-testid="button-create-post">
          <Plus className="w-4 h-4 mr-2" />New Post
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input className="pl-9" placeholder="Search posts..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {isLoading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-28 bg-muted animate-pulse rounded-lg" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <BookOpen className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <p className="text-muted-foreground">No posts found</p>
          <Button onClick={openCreate} className="mt-4" variant="outline">Write your first post</Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(post => (
            <Card key={post.id} className="border hover-elevate" data-testid={`card-post-${post.id}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="w-9 h-9 rounded-md bg-green-500/10 flex items-center justify-center shrink-0 mt-0.5">
                      <BookOpen className="w-4 h-4 text-green-600" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-foreground">{post.title}</p>
                        <Badge variant={post.isPublished ? "default" : "secondary"} className="text-xs">
                          {post.isPublished ? <Eye className="w-3 h-3 mr-1" /> : <EyeOff className="w-3 h-3 mr-1" />}
                          {post.isPublished ? "Published" : "Draft"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{post.excerpt || "No excerpt"}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />{format(new Date(post.createdAt), "MMM d, yyyy")}
                        </span>
                        <span className="text-xs text-muted-foreground">/{post.slug}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button size="icon" variant="ghost" onClick={() => openEdit(post)} data-testid={`button-edit-post-${post.id}`}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setDeleteId(post.id)} data-testid={`button-delete-post-${post.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Post" : "Create New Post"}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: editing ? f.slug : slugify(e.target.value) }))} required data-testid="input-post-title" />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: slugify(e.target.value) }))} required data-testid="input-post-slug" />
            </div>
            <div className="space-y-2">
              <Label>Excerpt</Label>
              <Textarea
                value={form.excerpt}
                onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))}
                rows={2}
                placeholder="Short summary..."
                data-testid="input-post-excerpt"
              />
            </div>
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea
                value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                rows={10}
                placeholder="HTML content..."
                data-testid="input-post-content"
              />
            </div>
            <div className="space-y-2">
              <Label>Featured Image</Label>
              <div className="flex flex-col gap-2">
                <Input
                  value={form.featuredImage}
                  onChange={e => setForm(f => ({ ...f, featuredImage: e.target.value }))}
                  placeholder="https://... or /uploads/..."
                  data-testid="input-post-image"
                />
                <div className="flex items-center gap-3">
                  <Input
                    type="file"
                    accept="image/*,application/pdf,video/*"
                    onChange={handleImageUpload}
                  />
                  <Button type="button" variant="outline" disabled={uploading}>
                    {uploading ? "Uploading..." : "Upload"}
                  </Button>
                </div>
                {form.featuredImage && (
                  <div className="mt-2">
                    <Label className="text-xs text-muted-foreground">Preview</Label>
                    <div className="mt-1 rounded-md overflow-hidden border w-full max-h-48 flex items-center justify-center bg-muted">
                      {/* Best-effort preview; for non-image types the browser will just show a broken image icon */}
                      <img src={form.featuredImage} alt="Featured" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Meta Title</Label>
              <Input
                value={form.metaTitle}
                onChange={e => setForm(f => ({ ...f, metaTitle: e.target.value }))}
                placeholder="SEO title for this post"
              />
            </div>
            <div className="space-y-2">
              <Label>Meta Description</Label>
              <Textarea
                value={form.metaDescription}
                onChange={e => setForm(f => ({ ...f, metaDescription: e.target.value }))}
                rows={2}
                placeholder="SEO description used in search results"
              />
            </div>
            <div className="space-y-2">
              <Label>Meta Keywords</Label>
              <Textarea
                value={form.metaKeywords}
                onChange={e => setForm(f => ({ ...f, metaKeywords: e.target.value }))}
                rows={2}
                placeholder="e.g. web development, SEO, digital agency"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={form.isPublished} onCheckedChange={c => setForm(f => ({ ...f, isPublished: c }))} id="published" />
              <Label htmlFor="published">Published</Label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isPending} data-testid="button-save-post">
                {isPending ? "Saving..." : (editing ? "Update Post" : "Create Post")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Delete Post?</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={() => deleteId && deleteMutation.mutate(deleteId)} disabled={deleteMutation.isPending}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
