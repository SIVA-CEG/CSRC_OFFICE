function requireRole(...allowedRoles) {
  return (req, res, next) => {
    const role = req.headers["x-user-role"];
    if (!role) {
      return res.status(401).json({ error: "Missing x-user-role header" });
    }
    if (!allowedRoles.includes(role)) {
      return res.status(403).json({ error: "Insufficient permissions for this action" });
    }
    next();
  };
}

module.exports = { requireRole };