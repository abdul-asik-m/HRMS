import rateLimit from "express-rate-limit";

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,

  skip: (req) => req.path.startsWith("/notifications"),

  message: {
    message: "Too many requests. Please try again later.",
  },
});

export const notificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    message: "Too many notification requests. Please try again later.",
  },
});
