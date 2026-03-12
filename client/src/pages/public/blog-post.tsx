import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { PublicLayout } from "@/components/public-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, BookOpen, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { BlogPost } from "@shared/schema";
import { format } from "date-fns";
import { useMeta } from "@/hooks/use-meta";

export default function PublicBlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading } = useQuery<BlogPost>({ queryKey: [`/api/blog/slug/${slug}`] as const });
  const { data: allPosts = [] } = useQuery<BlogPost[]>({ queryKey: ["/api/blog"] });

  const related = allPosts.filter(p => p.isPublished && p.slug !== slug).slice(0, 2);

  useMeta({
    title: post?.metaTitle || post?.title,
    description: post?.metaDescription || post?.excerpt,
    keywords: post?.metaKeywords,
  });

  if (isLoading) return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="space-y-4 animate-pulse">
          <div className="h-4 bg-muted rounded w-24" />
          <div className="h-12 bg-muted rounded w-3/4" />
          <div className="h-4 bg-muted rounded w-1/4" />
          <div className="h-96 bg-muted rounded" />
        </div>
      </div>
    </PublicLayout>
  );

  if (!post) return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-foreground mb-3">Post Not Found</h2>
        <p className="text-muted-foreground mb-6">The article you're looking for doesn't exist.</p>
        <Link href="/blog"><Button>Back to Blog</Button></Link>
      </div>
    </PublicLayout>
  );

  return (
    <PublicLayout>
      {/* Hero */}
      <div className="bg-gradient-to-br from-background to-primary/5 py-12 border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/blog">
            <Button variant="ghost" size="sm" className="mb-6 gap-2 text-muted-foreground">
              <ArrowLeft className="w-4 h-4" />Back to Blog
            </Button>
          </Link>
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="secondary">Article</Badge>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Calendar className="w-3.5 h-3.5" />
              {format(new Date(post.createdAt), "MMMM d, yyyy")}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4" data-testid="text-post-title">{post.title}</h1>
          {post.excerpt && <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">{post.excerpt}</p>}
        </div>
      </div>

      {/* Featured image */}
      {post.featuredImage && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div className="rounded-xl overflow-hidden border shadow-md">
            <img src={post.featuredImage} alt={post.title} className="w-full h-64 object-cover" />
          </div>
        </div>
      )}

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <article className="lg:col-span-3">
            <div
              className="prose prose-slate dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: post.content }}
              data-testid="text-post-content"
            />
          </article>

          {/* Sidebar */}
          <aside className="space-y-4">
            <Card className="border">
              <CardContent className="p-4">
                <p className="font-semibold text-sm text-foreground mb-3">About the Author</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-primary">ND</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">NexaDigital Team</p>
                    <p className="text-xs text-muted-foreground">Digital Experts</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border">
              <CardContent className="p-4">
                <p className="font-semibold text-sm text-foreground mb-3">Share Article</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="flex-1 text-xs">Twitter</Button>
                  <Button size="sm" variant="outline" className="flex-1 text-xs">LinkedIn</Button>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>

        {/* Related Posts */}
        {related.length > 0 && (
          <div className="mt-12 pt-8 border-t">
            <h3 className="text-xl font-bold text-foreground mb-6">Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {related.map(rPost => (
                <Card key={rPost.id} className="border hover-elevate group" data-testid={`card-related-${rPost.id}`}>
                  <CardContent className="p-5">
                    <span className="text-xs text-muted-foreground">{format(new Date(rPost.createdAt), "MMM d, yyyy")}</span>
                    <h4 className="font-bold text-foreground mt-1 mb-2 group-hover:text-primary transition-colors line-clamp-2">{rPost.title}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{rPost.excerpt}</p>
                    <Link href={`/blog/${rPost.slug}`}>
                      <Button variant="ghost" size="sm" className="gap-1 p-0 h-auto text-primary">
                        Read More <ArrowRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
