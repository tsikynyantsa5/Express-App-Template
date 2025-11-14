const fs = require("node:fs");
const path = require("node:path");
// node protocol imports
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
// you may also use your preferred templating engine

fs.readdirSync("routes")
  // this template uses modularized routes
  // we are going to require every route in /routes
  .filter(file => file.endsWith(".js"))
  // we only want the js files
  .forEach(file => {
    const { path: routes, router } = require("./routes/" + file);
    // extract the routes and router with object destructuring
    routes.forEach(route => {
      app.use(route, router);
      // router behaves like middleware
      console.log('Route "' + route + '" loaded');
      // log loaded route
    });
  });

app.use(express.static("public"));
// express static middleware
// anything in /public will be served statically
// great for serving css, js, and etc...

app.listen(3000, () => {
  // port 3000
  console.log('Webserver is ready!');  
});