var express = require("express");
var router = express.Router();
let Category = require("../schemas/category");
let { authenticate, authorize } = require("../middlewares/auth");

// view: USER, MOD, ADMIN
router.get(
  "/",
  authenticate,
  authorize(["USER", "MOD", "ADMIN"]),
  async function (req, res, next) {
    let cats = await Category.find({ isDeleted: false });
    res.Response(true, cats);
  }
);

router.get(
  "/:id",
  authenticate,
  authorize(["USER", "MOD", "ADMIN"]),
  async function (req, res, next) {
    try {
      let cat = await Category.findById(req.params.id);
      if (!cat || cat.isDeleted) return res.Response(false, "Not found", 404);
      res.Response(true, cat);
    } catch (err) {
      res.Response(false, err, 400);
    }
  }
);

// create: MOD, ADMIN
router.post(
  "/",
  authenticate,
  authorize(["MOD", "ADMIN"]),
  async function (req, res, next) {
    let newCat = new Category({
      name: req.body.name,
      description: req.body.description,
    });
    await newCat.save();
    res.Response(true, newCat, 201);
  }
);

// update: MOD, ADMIN
router.put(
  "/:id",
  authenticate,
  authorize(["MOD", "ADMIN"]),
  async function (req, res, next) {
    try {
      let cat = await Category.findById(req.params.id);
      if (!cat || cat.isDeleted) return res.Response(false, "Not found", 404);
      cat.name = req.body.name ? req.body.name : cat.name;
      cat.description = req.body.description
        ? req.body.description
        : cat.description;
      await cat.save();
      res.Response(true, cat);
    } catch (err) {
      res.Response(false, err, 400);
    }
  }
);

// delete: ADMIN
router.delete(
  "/:id",
  authenticate,
  authorize(["ADMIN"]),
  async function (req, res, next) {
    try {
      let cat = await Category.findById(req.params.id);
      if (!cat || cat.isDeleted) return res.Response(false, "Not found", 404);
      cat.isDeleted = true;
      await cat.save();
      res.Response(true, "deleted");
    } catch (err) {
      res.Response(false, err, 400);
    }
  }
);

module.exports = router;
