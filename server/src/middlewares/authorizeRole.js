const authorizeRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      message: "Anda tidak memiliki hak akses untuk fitur ini"
    });
  }

  next();
};

module.exports = authorizeRole;