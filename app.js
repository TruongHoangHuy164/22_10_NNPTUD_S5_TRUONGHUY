var createError = require("http-errors");
var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
let mongoose = require("mongoose");

// Database connection
// Use MONGODB_URI environment variable if provided, otherwise fall back to local MongoDB
const mongoUri =
  process.env.MONGODB_URI || "mongodb://localhost:27017/NNPTUD-S5";
mongoose
  .connect(mongoUri)
  .then(() => console.log("MongoDB connected to", mongoUri))
  .catch((err) => console.log(err));

var indexRouter = require("./routes/index");
var usersRouter = require("./routes/users");
var productRouter = require("./routes/product");
var categoryRouter = require("./routes/category");
var responseMiddleware = require("./middlewares/response");

var app = express();

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// standard response helper
app.use(responseMiddleware);

app.use("/", indexRouter);
app.use("/users", usersRouter);
app.use("/roles", require("./routes/roles"));
app.use("/auth", require("./routes/auth"));
app.use("/products", productRouter);
app.use("/categories", categoryRouter);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};

  // render the error page
  // Use standardized response
  res.Response(false, err.message || err, err.status || 500);
});

module.exports = app;
