import { drizzle } from "drizzle-orm/node-postgres";
import { eq, desc, sql } from "drizzle-orm";
import pg from "pg";
import bcrypt from "bcrypt";
import {
  users, pages, services, blogPosts, leads, siteSettings, themeSettings,
  type User, type InsertUser,
  type Page, type InsertPage,
  type Service, type InsertService,
  type BlogPost, type InsertBlogPost,
  type Lead, type InsertLead,
  type SiteSettings, type InsertSiteSettings,
  type ThemeSettings, type InsertThemeSettings,
} from "@shared/schema";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool);

export interface IStorage {
  // Users
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Pages
  getPages(): Promise<Page[]>;
  getPage(id: number): Promise<Page | undefined>;
  getPageBySlug(slug: string): Promise<Page | undefined>;
  createPage(page: InsertPage): Promise<Page>;
  updatePage(id: number, page: Partial<InsertPage>): Promise<Page | undefined>;
  deletePage(id: number): Promise<void>;

  // Services
  getServices(): Promise<Service[]>;
  getService(id: number): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, service: Partial<InsertService>): Promise<Service | undefined>;
  deleteService(id: number): Promise<void>;

  // Blog Posts
  getBlogPosts(): Promise<BlogPost[]>;
  getBlogPost(id: number): Promise<BlogPost | undefined>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | undefined>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: number, post: Partial<InsertBlogPost>): Promise<BlogPost | undefined>;
  deleteBlogPost(id: number): Promise<void>;

  // Leads
  getLeads(): Promise<Lead[]>;
  getLead(id: number): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLeadStatus(id: number, status: string): Promise<Lead | undefined>;
  deleteLead(id: number): Promise<void>;

  // Site Settings
  getSiteSettings(): Promise<SiteSettings | undefined>;
  upsertSiteSettings(settings: InsertSiteSettings): Promise<SiteSettings>;

  // Theme Settings
  getThemeSettings(): Promise<ThemeSettings | undefined>;
  upsertThemeSettings(settings: InsertThemeSettings): Promise<ThemeSettings>;

  // Stats
  getStats(): Promise<{ pages: number; blogPosts: number; leads: number; services: number }>;

  // Setup
  runMigrations(): Promise<void>;
  seedData(): Promise<void>;
}

export class DbStorage implements IStorage {
  async runMigrations() {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'admin',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS pages (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        content TEXT NOT NULL DEFAULT '',
        meta_title TEXT NOT NULL DEFAULT '',
        meta_description TEXT NOT NULL DEFAULT '',
        meta_keywords TEXT NOT NULL DEFAULT '',
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        image TEXT NOT NULL DEFAULT '',
        icon TEXT NOT NULL DEFAULT 'Zap',
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        content TEXT NOT NULL DEFAULT '',
        excerpt TEXT NOT NULL DEFAULT '',
        featured_image TEXT NOT NULL DEFAULT '',
        meta_title TEXT NOT NULL DEFAULT '',
        meta_description TEXT NOT NULL DEFAULT '',
        meta_keywords TEXT NOT NULL DEFAULT '',
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      ALTER TABLE pages
      ADD COLUMN IF NOT EXISTS meta_keywords TEXT NOT NULL DEFAULT ''
    `);
    await db.execute(sql`
      ALTER TABLE blog_posts
      ADD COLUMN IF NOT EXISTS meta_title TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS meta_description TEXT NOT NULL DEFAULT '',
      ADD COLUMN IF NOT EXISTS meta_keywords TEXT NOT NULL DEFAULT ''
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS leads (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL DEFAULT '',
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'new',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS site_settings (
        id SERIAL PRIMARY KEY,
        site_name TEXT NOT NULL DEFAULT 'NexaDigital',
        tagline TEXT NOT NULL DEFAULT 'Building Digital Excellence',
        logo TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        social_twitter TEXT NOT NULL DEFAULT '',
        social_linkedin TEXT NOT NULL DEFAULT '',
        social_facebook TEXT NOT NULL DEFAULT ''
      )
    `);
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS theme_settings (
        id SERIAL PRIMARY KEY,
        primary_color TEXT NOT NULL DEFAULT '#3B82F6',
        secondary_color TEXT NOT NULL DEFAULT '#8B5CF6',
        font_family TEXT NOT NULL DEFAULT 'Inter',
        dark_mode BOOLEAN NOT NULL DEFAULT FALSE
      )
    `);
  }

  async seedData() {
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) return;

    const hashedPassword = await bcrypt.hash("admin123", 10);
    await db.insert(users).values({
      name: "Admin User",
      email: "admin@nexadigital.com",
      password: hashedPassword,
      role: "admin",
    });

    await db.insert(pages).values([
      {
        title: "Home",
        slug: "home",
        content: "<h1>Welcome to NexaDigital</h1><p>We are a leading digital agency specializing in web development, design, and digital marketing. Our team of experts delivers cutting-edge solutions tailored to your business needs.</p>",
        metaTitle: "NexaDigital - Building Digital Excellence",
        metaDescription: "Leading digital agency specializing in web development, design, and digital marketing.",
        isPublished: true,
      },
      {
        title: "About Us",
        slug: "about",
        content: "<h2>Our Story</h2><p>Founded in 2018, NexaDigital has grown from a small startup to a full-service digital agency serving clients worldwide. We believe in the power of technology to transform businesses and create meaningful digital experiences.</p><h2>Our Mission</h2><p>To empower businesses with innovative digital solutions that drive growth, improve efficiency, and create lasting connections with their audiences.</p>",
        metaTitle: "About NexaDigital - Our Story & Mission",
        metaDescription: "Learn about NexaDigital's story, mission, and the team behind our digital success.",
        isPublished: true,
      },
      {
        title: "Contact",
        slug: "contact",
        content: "<h2>Get in Touch</h2><p>We'd love to hear from you. Fill out the form below and our team will get back to you within 24 hours.</p>",
        metaTitle: "Contact NexaDigital - Let's Work Together",
        metaDescription: "Get in touch with NexaDigital to discuss your digital project.",
        isPublished: true,
      },
    ]);

    await db.insert(services).values([
      {
        title: "Web Development",
        description: "We build fast, scalable, and beautiful web applications using cutting-edge technologies. From simple landing pages to complex enterprise platforms, we deliver solutions that exceed expectations.",
        image: "",
        icon: "Code",
        isActive: true,
        sortOrder: 1,
      },
      {
        title: "UI/UX Design",
        description: "Our design team creates stunning, user-centered interfaces that delight your users and drive conversions. We combine aesthetics with functionality to create memorable digital experiences.",
        image: "",
        icon: "Palette",
        isActive: true,
        sortOrder: 2,
      },
      {
        title: "Digital Marketing",
        description: "From SEO and content marketing to social media and paid advertising, we help you reach your target audience and grow your online presence with data-driven strategies.",
        image: "",
        icon: "TrendingUp",
        isActive: true,
        sortOrder: 3,
      },
    ]);

    await db.insert(blogPosts).values([
      {
        title: "10 Web Development Trends to Watch in 2025",
        slug: "web-development-trends-2025",
        content: "<p>The web development landscape is constantly evolving. Here are the top trends shaping the industry in 2025...</p><h2>1. AI-Powered Development</h2><p>Artificial intelligence is revolutionizing how we build websites and applications. From code completion to automated testing, AI tools are making developers more productive than ever.</p><h2>2. Edge Computing</h2><p>Moving computation closer to users improves performance and reduces latency. Edge computing is becoming the new standard for high-performance web applications.</p>",
        excerpt: "Discover the most important web development trends that will shape the digital landscape in 2025 and beyond.",
        featuredImage: "",
        isPublished: true,
      },
      {
        title: "Why User Experience Design Matters More Than Ever",
        slug: "ux-design-importance",
        content: "<p>In today's competitive digital landscape, user experience can make or break your product. Let's explore why UX design has become a critical business differentiator...</p><h2>The ROI of Great UX</h2><p>Studies show that every dollar invested in UX design returns $100. That's an ROI of 9,900%. Companies that prioritize UX see higher conversion rates, lower churn, and stronger brand loyalty.</p>",
        excerpt: "User experience design is no longer optional. Learn why investing in UX is one of the smartest business decisions you can make.",
        featuredImage: "",
        isPublished: true,
      },
      {
        title: "The Power of Data-Driven Digital Marketing",
        slug: "data-driven-digital-marketing",
        content: "<p>Gone are the days of guesswork in marketing. Today's most successful campaigns are built on solid data and analytics...</p><h2>Understanding Your Audience</h2><p>Data-driven marketing starts with deeply understanding your audience. By analyzing user behavior, demographics, and preferences, you can create highly targeted campaigns that resonate.</p>",
        excerpt: "Learn how data analytics is transforming digital marketing and how your business can leverage data to drive growth.",
        featuredImage: "",
        isPublished: true,
      },
    ]);

    await db.insert(leads).values([
      {
        name: "Sarah Johnson",
        email: "sarah.johnson@techstartup.com",
        phone: "+1 (555) 234-5678",
        message: "We need a complete website redesign for our SaaS platform. Looking for modern design with great UX.",
        status: "new",
      },
      {
        name: "Michael Chen",
        email: "m.chen@retailco.com",
        phone: "+1 (555) 876-5432",
        message: "Interested in your digital marketing services. We want to increase our online presence and drive more traffic.",
        status: "contacted",
      },
      {
        name: "Emily Rodriguez",
        email: "emily@localrestaurant.com",
        phone: "+1 (555) 345-6789",
        message: "Need a new website for my restaurant with online ordering capabilities.",
        status: "converted",
      },
    ]);

    await db.insert(siteSettings).values({
      siteName: "NexaDigital",
      tagline: "Building Digital Excellence",
      logo: "",
      phone: "+1 (555) 123-4567",
      email: "hello@nexadigital.com",
      address: "123 Digital Avenue, Tech City, CA 94102",
      socialTwitter: "https://twitter.com/nexadigital",
      socialLinkedin: "https://linkedin.com/company/nexadigital",
      socialFacebook: "https://facebook.com/nexadigital",
    });

    await db.insert(themeSettings).values({
      primaryColor: "#3B82F6",
      secondaryColor: "#8B5CF6",
      fontFamily: "Inter",
      darkMode: false,
    });
  }

  async getUserByEmail(email: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser) {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async getPages() {
    return db.select().from(pages).orderBy(desc(pages.createdAt));
  }

  async getPage(id: number) {
    const [page] = await db.select().from(pages).where(eq(pages.id, id));
    return page;
  }

  async getPageBySlug(slug: string) {
    const [page] = await db.select().from(pages).where(eq(pages.slug, slug));
    return page;
  }

  async createPage(page: InsertPage) {
    const [created] = await db.insert(pages).values(page).returning();
    return created;
  }

  async updatePage(id: number, page: Partial<InsertPage>) {
    const [updated] = await db.update(pages).set({ ...page, updatedAt: new Date() }).where(eq(pages.id, id)).returning();
    return updated;
  }

  async deletePage(id: number) {
    await db.delete(pages).where(eq(pages.id, id));
  }

  async getServices() {
    return db.select().from(services).orderBy(services.sortOrder);
  }

  async getService(id: number) {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service;
  }

  async createService(service: InsertService) {
    const [created] = await db.insert(services).values(service).returning();
    return created;
  }

  async updateService(id: number, service: Partial<InsertService>) {
    const [updated] = await db.update(services).set(service).where(eq(services.id, id)).returning();
    return updated;
  }

  async deleteService(id: number) {
    await db.delete(services).where(eq(services.id, id));
  }

  async getBlogPosts() {
    return db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
  }

  async getBlogPost(id: number) {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id));
    return post;
  }

  async getBlogPostBySlug(slug: string) {
    const [post] = await db.select().from(blogPosts).where(eq(blogPosts.slug, slug));
    return post;
  }

  async createBlogPost(post: InsertBlogPost) {
    const [created] = await db.insert(blogPosts).values(post).returning();
    return created;
  }

  async updateBlogPost(id: number, post: Partial<InsertBlogPost>) {
    const [updated] = await db.update(blogPosts).set({ ...post, updatedAt: new Date() }).where(eq(blogPosts.id, id)).returning();
    return updated;
  }

  async deleteBlogPost(id: number) {
    await db.delete(blogPosts).where(eq(blogPosts.id, id));
  }

  async getLeads() {
    return db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async getLead(id: number) {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead;
  }

  async createLead(lead: InsertLead) {
    const [created] = await db.insert(leads).values(lead).returning();
    return created;
  }

  async updateLeadStatus(id: number, status: string) {
    const [updated] = await db.update(leads).set({ status }).where(eq(leads.id, id)).returning();
    return updated;
  }

  async deleteLead(id: number) {
    await db.delete(leads).where(eq(leads.id, id));
  }

  async getSiteSettings() {
    const [settings] = await db.select().from(siteSettings).limit(1);
    return settings;
  }

  async upsertSiteSettings(settings: InsertSiteSettings) {
    const existing = await this.getSiteSettings();
    if (existing) {
      const [updated] = await db.update(siteSettings).set(settings).where(eq(siteSettings.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(siteSettings).values(settings).returning();
      return created;
    }
  }

  async getThemeSettings() {
    const [settings] = await db.select().from(themeSettings).limit(1);
    return settings;
  }

  async upsertThemeSettings(settings: InsertThemeSettings) {
    const existing = await this.getThemeSettings();
    if (existing) {
      const [updated] = await db.update(themeSettings).set(settings).where(eq(themeSettings.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(themeSettings).values(settings).returning();
      return created;
    }
  }

  async getStats() {
    const [pagesCount] = await db.select({ count: sql<number>`count(*)` }).from(pages);
    const [postsCount] = await db.select({ count: sql<number>`count(*)` }).from(blogPosts);
    const [leadsCount] = await db.select({ count: sql<number>`count(*)` }).from(leads);
    const [servicesCount] = await db.select({ count: sql<number>`count(*)` }).from(services);
    return {
      pages: Number(pagesCount.count),
      blogPosts: Number(postsCount.count),
      leads: Number(leadsCount.count),
      services: Number(servicesCount.count),
    };
  }
}

export const storage = new DbStorage();
