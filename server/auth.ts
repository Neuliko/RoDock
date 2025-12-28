import passport from "passport";
import { Strategy as OAuth2Strategy } from "passport-oauth2";
import { type Express } from "express";
import session from "express-session";
import createMemoryStore from "memorystore";
import { users } from "@shared/schema";
import { storage } from "./storage";

export function setupAuth(app: Express) {
  const MemoryStore = createMemoryStore(session);
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "r0bl0x_s3cr3t_k3y",
    resave: false,
    saveUninitialized: false,
    cookie: {},
    store: new MemoryStore({
      checkPeriod: 86400000,
    }),
  };

  if (app.get("env") === "production") {
    app.set("trust proxy", 1);
    sessionSettings.cookie = {
      secure: true,
    };
  }

  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Mock Auth for Development (since we don't have real Roblox keys configured yet)
  app.post("/api/auth/dev-login", async (req, res) => {
    const username = req.body.username || "DemoAdmin";
    // Find or create the mock user
    let user = await storage.getUserByRobloxId("123456789"); 
    if (!user) {
        // If seed didn't run or something, ensure user exists
        user = await storage.createUser({
            robloxId: "123456789",
            username: "DemoAdmin",
            displayName: "Chief Administrator",
            role: "admin",
            rankId: 255
        });
    }
    
    req.login(user, (err) => {
      if (err) return res.status(500).json({ message: "Login failed" });
      res.json(user);
    });
  });

  // Setup Roblox OAuth (Placeholder)
  // To enable: Set ROBLOX_CLIENT_ID and ROBLOX_CLIENT_SECRET env vars
  if (process.env.ROBLOX_CLIENT_ID && process.env.ROBLOX_CLIENT_SECRET) {
    passport.use(
      "roblox",
      new OAuth2Strategy(
        {
          authorizationURL: "https://apis.roblox.com/oauth/v1/authorize",
          tokenURL: "https://apis.roblox.com/oauth/v1/token",
          clientID: process.env.ROBLOX_CLIENT_ID,
          clientSecret: process.env.ROBLOX_CLIENT_SECRET,
          callbackURL: `${process.env.REPLIT_DEV_DOMAIN}/api/auth/roblox/callback`,
          scope: ["openid", "profile"],
        },
        async (accessToken: string, refreshToken: string, profile: any, cb: any) => {
          try {
            // Profile fetching usually requires a separate call to userinfo endpoint in generic OAuth2
            const userRes = await fetch("https://apis.roblox.com/oauth/v1/userinfo", {
                headers: { Authorization: `Bearer ${accessToken}` }
            });
            const userData = await userRes.json();
            
            // userData.sub is the Roblox ID
            let user = await storage.getUserByRobloxId(userData.sub);
            if (!user) {
              user = await storage.createUser({
                robloxId: userData.sub,
                username: userData.preferred_username || userData.name || "Unknown",
                displayName: userData.nickname || userData.name,
                avatarUrl: userData.picture,
                role: "guest", // Default role
              });
            }
            return cb(null, user);
          } catch (err) {
            return cb(err);
          }
        }
      )
    );

    app.get("/api/auth/roblox", passport.authenticate("roblox"));
    app.get(
      "/api/auth/roblox/callback",
      passport.authenticate("roblox", { failureRedirect: "/login" }),
      (req, res) => {
        res.redirect("/");
      }
    );
  }

  app.post("/api/auth/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.json({ message: "Logged out" });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json(req.user);
  });
}
