module.exports = function (req, res, next) {
  /**
   * res.Response(success, data, status)
   * - success: boolean
   * - data: any
   * - status: http status code (default 200)
   */
  res.Response = function (success, data, status = 200) {
    // keep consistent JSON response shape
    res.status(status).json({ success: !!success, data: data });
  };
  next();
};
