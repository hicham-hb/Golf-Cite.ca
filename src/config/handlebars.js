
import { create } from "express-handlebars";

export function handlebarsEngine() {
  return create({
    extname: ".handlebars",
    defaultLayout: "main",
    helpers: {
      isAdmin: (role) => role === "ADMIN",
      eq: (a, b) => String(a) === String(b),
    },
  }).engine;
}



