import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { PublicLayout } from "@/components/public-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen, Calendar, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import type { BlogPost } from "@shared/schema";
import { format } from "date-fns";
import { useMeta } from "@/hooks/use-meta";

export default function PublicBlog() {
  const [search, setSearch] = useState("");
  const { data: posts = [], isLoading } = useQuery<BlogPost[]>({ queryKey: ["/api/blog"] });

  const published = posts.filter(p => p.isPublished);
  const filtered = published.filter(p =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.excerpt.toLowerCase().includes(search.toLowerCase())
  );

  useMeta({
    title: "Blog | NexaDigital",
    description: "Insights, tutorials, and strategy guides from the NexaDigital team.",
    keywords: "blog, web development blog, digital marketing blog, NexaDigital",
  });

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative py-20 bg-gradient-to-br from-background to-primary/5 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 right-20 w-64 h-64 bg-primary/8 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <Badge className="mb-4" variant="secondary">Blog</Badge>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">Insights & Expertise</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Stay up to date with the latest trends, tips, and strategies in digital marketing, web development, and design.
          </p>
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              className="pl-9 bg-background"
              placeholder="Search articles..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              data-testid="input-blog-search"
            />
          </div>
        </div>
      </section>

      {/* Posts */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <div key={i} className="h-72 bg-muted animate-pulse rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground text-lg">No articles found</p>
            {search && <Button variant="ghost" onClick={() => setSearch("")} className="mt-2">Clear search</Button>}
          </div>
        ) : (
          <>
            {/* Featured post */}
            {filtered.length > 0 && (
              <div className="mb-8">
                <Card className="border hover-elevate overflow-hidden" data-testid={`card-blog-featured-${filtered[0].id}`}>
                  <div className="grid grid-cols-1 md:grid-cols-2">
                    <div className="h-56 md:h-auto bg-gradient-to-br from-primary/20 via-primary/10 to-accent/20 flex items-center justify-center p-8">
                      <div className="text-center">
                        <BookOpen className="w-12 h-12 text-primary mx-auto mb-3" />
                        <Badge>Featured</Badge>
                      </div>
                    </div>
                    <CardContent className="p-8 flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-3">
                        <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{format(new Date(filtered[0].createdAt), "MMMM d, yyyy")}</span>
                      </div>
                      <h2 className="text-2xl font-bold text-foreground mb-3">{filtered[0].title}</h2>
                      <p className="text-muted-foreground mb-5 leading-relaxed">{filtered[0].excerpt}</p>
                      <Link href={`/blog/${filtered[0].slug}`}>
                        <Button className="gap-2 self-start" data-testid={`button-read-${filtered[0].id}`}>
                          Read Article <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </CardContent>
                  </div>
                </Card>
              </div>
            )}

            {/* Rest of posts */}
            {filtered.length > 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.slice(1).map(post => (
                  <Card key={post.id} className="border hover-elevate group overflow-hidden" data-testid={`card-blog-${post.id}`}>
                    <div className="h-40 bg-gradient-to-br from-primary/15 to-accent/15 flex items-center justify-center">
                      <BookOpen className="w-8 h-8 text-primary/50" />
                    </div>
                    <CardContent className="p-5">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Calendar className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{format(new Date(post.createdAt), "MMM d, yyyy")}</span>
                      </div>
                      <h3 className="font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">{post.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{post.excerpt}</p>
                      <Link href={`/blog/${post.slug}`}>
                        <Button variant="ghost" size="sm" className="gap-1 p-0 h-auto text-primary">
                          Read More <ArrowRight className="w-3 h-3" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </PublicLayout>
  );
}
