var express = require("express");
var router = express.Router();
let Product = require("../schemas/product");
let Category = require("../schemas/category");
let { authenticate, authorize } = require("../middlewares/auth");

// view: USER, MOD, ADMIN
router.get(
  "/",
  authenticate,
  authorize(["USER", "MOD", "ADMIN"]),
  async function (req, res, next) {
    let prods = await Product.find({ isDeleted: false }).populate({
      path: "category",
      select: "name",
    });
    res.Response(true, prods);
  }
);

router.get(
  "/:id",
  authenticate,
  authorize(["USER", "MOD", "ADMIN"]),
  async function (req, res, next) {
    try {
      let p = await Product.findById(req.params.id).populate({
        path: "category",
        select: "name",
      });
      if (!p || p.isDeleted) return res.Response(false, "Not found", 404);
      res.Response(true, p);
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
    try {
      let category = req.body.category
        ? await Category.findById(req.body.category)
        : null;
      let newP = new Product({
        name: req.body.name,
        description: req.body.description,
        price: req.body.price || 0,
        category: category ? category._id : undefined,
      });
      await newP.save();
      res.Response(true, newP, 201);
    } catch (err) {
      res.Response(false, err, 400);
    }
  }
);

// update: MOD, ADMIN
router.put(
  "/:id",
  authenticate,
  authorize(["MOD", "ADMIN"]),
  async function (req, res, next) {
    try {
      let p = await Product.findById(req.params.id);
      if (!p || p.isDeleted) return res.Response(false, "Not found", 404);
      p.name = req.body.name ? req.body.name : p.name;
      p.description = req.body.description
        ? req.body.description
        : p.description;
      p.price = req.body.price !== undefined ? req.body.price : p.price;
      if (req.body.category) p.category = req.body.category;
      await p.save();
      res.Response(true, p);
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
      let p = await Product.findById(req.params.id);
      if (!p || p.isDeleted) return res.Response(false, "Not found", 404);
      p.isDeleted = true;
      await p.save();
      res.Response(true, "deleted");
    } catch (err) {
      res.Response(false, err, 400);
    }
  }
);

module.exports = router;
