var express = require("express");
var router = express.Router();
let users = require("../schemas/users");
let roles = require("../schemas/roles");
let bcrypt = require("bcrypt");
let jwt = require("jsonwebtoken");

router.post("/register", async function (req, res, next) {
  let role = await roles.findOne({ name: "USER" });
  role = role._id;
  let newUser = new users({
    username: req.body.username,
    email: req.body.email,
    password: req.body.password,
    role: role,
  });
  await newUser.save();
  res.Response(true, "dang ki thanh cong");
});
router.post("/login", async function (req, res, next) {
  let username = req.body.username;
  let password = req.body.password;
  let user = await users.findOne({
    username: username,
  });
  if (!user) {
    return res.Response(false, "user khong ton tai", 404);
  } else {
    let result = bcrypt.compareSync(password, user.password);
    if (result) {
      let token = jwt.sign(
        {
          _id: user._id,
          exp: Date.now() + 15 * 60 * 1000,
        },
        "NNPTUD"
      );
      res.cookie("token", "Bearer " + token, {
        httpOnly: true,
        maxAge: 60 * 1000 * 60 * 24 * 7,
      });
      res.Response(true, token);
    } else {
      res.Response(false, "user sai password", 401);
    }
  }
});
router.post("/logout", function (req, res, next) {
  try {
    res.cookie("token", "");
    res.Response(true, "Logout thanh cong");
  } catch (error) {
    res.Response(false, error, 500);
  }
});
router.get("/me", async function (req, res, next) {
  let token = req.headers.authorization
    ? req.headers.authorization
    : req.cookies.token;
  if (token && token.startsWith("Bearer")) {
    token = token.split(" ")[1];
    if (jwt.verify(token, "NNPTUD")) {
      if (jwt.decode(token).exp < Date.now()) {
        return res.Response(false, "user chua dang nhap", 403);
      } else {
        let userId = jwt.decode(token)._id;
        let user = await users
          .findById(userId)
          .select("username avatarURL email fullname role")
          .populate({
            path: "role",
            select: "name",
          });
        if (user) {
          res.Response(true, user, 200);
        }
      }
    } else {
      return res.Response(false, "user chua dang nhap", 403);
    }
  } else {
    return res.Response(false, "user chua dang nhap", 403);
  }
});

module.exports = router;
