import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import multer from "multer";
import path from "path";
import fs from "fs";

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      const uploadDir = path.join(process.cwd(), "client/public/uploads");
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      cb(null, uploadDir);
    },
    filename: (_req, file, cb) => {
      const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, unique + path.extname(file.originalname));
    },
  }),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB to support images, PDFs, and videos
  fileFilter: (_req, file, cb) => {
    const allowedMimeTypes = [
      // Images
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      // Documents
      "application/pdf",
      // Video
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type"));
    }
  },
});

function requireAuth(req: Request, res: Response, next: Function) {
  if ((req.session as any).userId) {
    next();
  } else {
    res.status(401).json({ error: "Unauthorized" });
  }
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }
    const user = await storage.getUserByEmail(email);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: "Invalid credentials" });
    (req.session as any).userId = user.id;
    (req.session as any).userEmail = user.email;
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    const userId = (req.session as any).userId;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });
    const user = await storage.getUserByEmail((req.session as any).userEmail);
    if (!user) return res.status(401).json({ error: "User not found" });
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  });

  // Stats (admin)
  app.get("/api/stats", requireAuth, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  // Pages
  app.get("/api/pages", async (req, res) => {
    const allPages = await storage.getPages();
    res.json(allPages);
  });

  app.get("/api/pages/slug/:slug", async (req, res) => {
    const page = await storage.getPageBySlug(req.params.slug);
    if (!page) return res.status(404).json({ error: "Page not found" });
    res.json(page);
  });

  app.get("/api/pages/:id", async (req, res) => {
    const page = await storage.getPage(Number(req.params.id));
    if (!page) return res.status(404).json({ error: "Page not found" });
    res.json(page);
  });

  app.post("/api/pages", requireAuth, async (req, res) => {
    try {
      const page = await storage.createPage(req.body);
      res.status(201).json(page);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.put("/api/pages/:id", requireAuth, async (req, res) => {
    const page = await storage.updatePage(Number(req.params.id), req.body);
    if (!page) return res.status(404).json({ error: "Page not found" });
    res.json(page);
  });

  app.delete("/api/pages/:id", requireAuth, async (req, res) => {
    await storage.deletePage(Number(req.params.id));
    res.json({ success: true });
  });

  // Services
  app.get("/api/services", async (req, res) => {
    const allServices = await storage.getServices();
    res.json(allServices);
  });

  app.get("/api/services/:id", async (req, res) => {
    const service = await storage.getService(Number(req.params.id));
    if (!service) return res.status(404).json({ error: "Service not found" });
    res.json(service);
  });

  app.post("/api/services", requireAuth, async (req, res) => {
    try {
      const service = await storage.createService(req.body);
      res.status(201).json(service);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.put("/api/services/:id", requireAuth, async (req, res) => {
    const service = await storage.updateService(Number(req.params.id), req.body);
    if (!service) return res.status(404).json({ error: "Service not found" });
    res.json(service);
  });

  app.delete("/api/services/:id", requireAuth, async (req, res) => {
    await storage.deleteService(Number(req.params.id));
    res.json({ success: true });
  });

  // Blog Posts
  app.get("/api/blog", async (req, res) => {
    const posts = await storage.getBlogPosts();
    res.json(posts);
  });

  app.get("/api/blog/slug/:slug", async (req, res) => {
    const post = await storage.getBlogPostBySlug(req.params.slug);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  });

  app.get("/api/blog/:id", async (req, res) => {
    const post = await storage.getBlogPost(Number(req.params.id));
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  });

  app.post("/api/blog", requireAuth, async (req, res) => {
    try {
      const post = await storage.createBlogPost(req.body);
      res.status(201).json(post);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.put("/api/blog/:id", requireAuth, async (req, res) => {
    const post = await storage.updateBlogPost(Number(req.params.id), req.body);
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.json(post);
  });

  app.delete("/api/blog/:id", requireAuth, async (req, res) => {
    await storage.deleteBlogPost(Number(req.params.id));
    res.json({ success: true });
  });

  // Leads
  app.get("/api/leads", requireAuth, async (req, res) => {
    const allLeads = await storage.getLeads();
    res.json(allLeads);
  });

  app.post("/api/leads", async (req, res) => {
    try {
      const { name, email, phone, message } = req.body;
      if (!name || !email || !message) {
        return res.status(400).json({ error: "Name, email, and message are required" });
      }
      const lead = await storage.createLead({ name, email, phone: phone || "", message, status: "new" });
      res.status(201).json(lead);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  });

  app.put("/api/leads/:id/status", requireAuth, async (req, res) => {
    const { status } = req.body;
    if (!status) return res.status(400).json({ error: "Status required" });
    const lead = await storage.updateLeadStatus(Number(req.params.id), status);
    if (!lead) return res.status(404).json({ error: "Lead not found" });
    res.json(lead);
  });

  app.delete("/api/leads/:id", requireAuth, async (req, res) => {
    await storage.deleteLead(Number(req.params.id));
    res.json({ success: true });
  });

  // Site Settings
  app.get("/api/settings/site", async (req, res) => {
    const settings = await storage.getSiteSettings();
    res.json(settings || {});
  });

  app.put("/api/settings/site", requireAuth, async (req, res) => {
    const settings = await storage.upsertSiteSettings(req.body);
    res.json(settings);
  });

  // Theme Settings
  app.get("/api/settings/theme", async (req, res) => {
    const settings = await storage.getThemeSettings();
    res.json(settings || {});
  });

  app.put("/api/settings/theme", requireAuth, async (req, res) => {
    const settings = await storage.upsertThemeSettings(req.body);
    res.json(settings);
  });

  // File upload
  app.post("/api/upload", requireAuth, upload.single("file"), (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const url = `/uploads/${req.file.filename}`;
    res.json({ url });
  });

  // AI Chatbot
  app.post("/api/chat", async (req, res) => {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "Message required" });

    const siteInfo = await storage.getSiteSettings();
    const services = await storage.getServices();
    const siteName = siteInfo?.siteName || "NexaDigital";
    const serviceList = services.map(s => s.title).join(", ");

    const responses: Record<string, string> = {
      default: `Thank you for reaching out to ${siteName}! I'm here to help. We offer ${serviceList}. Would you like to know more about any of our services, or would you like to schedule a consultation?`,
      pricing: `Our pricing varies based on project scope and requirements. We offer flexible packages starting from $999 for basic websites. For a custom quote, please fill out our contact form and our team will get back to you within 24 hours.`,
      services: `At ${siteName}, we specialize in: ${serviceList}. Each service is tailored to meet your specific business needs. Which service are you most interested in?`,
      contact: `You can reach us at ${siteInfo?.email || "hello@nexadigital.com"} or call us at ${siteInfo?.phone || "+1 (555) 123-4567"}. We're available Monday-Friday, 9am-6pm EST.`,
      hello: `Hello! Welcome to ${siteName}. I'm your virtual assistant. How can I help you today? You can ask me about our services, pricing, or how to get started.`,
      timeline: `Project timelines vary: Landing pages (1-2 weeks), Business websites (3-4 weeks), Complex web apps (8-16 weeks). We always provide a detailed timeline before starting any project.`,
    };

    const lowerMessage = message.toLowerCase();
    let reply = responses.default;
    if (lowerMessage.includes("price") || lowerMessage.includes("cost") || lowerMessage.includes("pricing")) {
      reply = responses.pricing;
    } else if (lowerMessage.includes("service") || lowerMessage.includes("offer") || lowerMessage.includes("do you")) {
      reply = responses.services;
    } else if (lowerMessage.includes("contact") || lowerMessage.includes("email") || lowerMessage.includes("phone") || lowerMessage.includes("reach")) {
      reply = responses.contact;
    } else if (lowerMessage.includes("hello") || lowerMessage.includes("hi") || lowerMessage.includes("hey")) {
      reply = responses.hello;
    } else if (lowerMessage.includes("time") || lowerMessage.includes("long") || lowerMessage.includes("deadline")) {
      reply = responses.timeline;
    }

    res.json({ reply });
  });

  return httpServer;
}
