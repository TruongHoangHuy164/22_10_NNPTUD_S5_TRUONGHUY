const mongoose = require("mongoose");
const Role = require("../schemas/roles");

async function seed() {
  await mongoose.connect("mongodb://localhost:27017/NNPTUD-S5");
  const roles = ["USER", "MOD", "ADMIN"];
  for (const name of roles) {
    const exists = await Role.findOne({ name });
    if (!exists) {
      await new Role({ name }).save();
      console.log("Created role", name);
    } else {
      console.log("Role exists", name);
    }
  }
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
