let jwt = require("jsonwebtoken");
let users = require("../schemas/users");

async function authenticate(req, res, next) {
  try {
    let token = req.headers.authorization
      ? req.headers.authorization
      : req.cookies.token;
    if (!token) return res.Response(false, "user chua dang nhap", 403);
    if (token.startsWith("Bearer")) token = token.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, "NNPTUD");
    } catch (e) {
      return res.Response(false, "user chua dang nhap", 403);
    }
    if (decoded.exp < Date.now())
      return res.Response(false, "token het han", 403);
    let user = await users
      .findById(decoded._id)
      .populate({ path: "role", select: "name" });
    if (!user) return res.Response(false, "user not found", 404);
    req.user = user;
    next();
  } catch (err) {
    return res.Response(false, err, 500);
  }
}

function authorize(allowedRoles = []) {
  return function (req, res, next) {
    if (!req.user) return res.Response(false, "user chua dang nhap", 403);
    let roleName =
      req.user.role && req.user.role.name ? req.user.role.name : null;
    if (!roleName) return res.Response(false, "no role assigned", 403);
    if (allowedRoles.includes(roleName)) return next();
    return res.Response(false, "khong du quyen", 403);
  };
}

module.exports = { authenticate, authorize };
