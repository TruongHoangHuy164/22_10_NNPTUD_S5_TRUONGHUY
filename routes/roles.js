var express = require("express");
var router = express.Router();
let roleSchema = require("../schemas/roles");

/* GET users listing. */
router.get("/", async function (req, res, next) {
  let roles = await roleSchema.find({ isDeleted: false });
  res.Response(true, roles);
});
router.get("/:id", async function (req, res, next) {
  try {
    let role = await roleSchema.findById(req.params.id);
    res.Response(true, role);
  } catch (error) {
    res.Response(false, error, 404);
  }
});

router.post("/", async function (req, res, next) {
  let newRole = new roleSchema({
    name: req.body.name,
  });
  await newRole.save();
  res.Response(true, newRole, 201);
});

module.exports = router;
