const express = require("express");
const router = new express.Router();
// initialize a new router

router.get('/', (req, res) => {
  res.render('index');
  // render index.ejs
});

module.exports = { path: ['/'], router };
// export the path and the router