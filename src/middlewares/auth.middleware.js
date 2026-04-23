export function requireAdmin(req, res, next) {
  if (!req.session?.user || req.session.user.role !== "ADMIN") {
    return res.status(401).redirect("/auth");
  }
  next();
}
