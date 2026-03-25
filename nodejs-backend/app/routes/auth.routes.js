// auth.routes.js
const { verifySignUp } = require('../middlewares');
const controller = require('../controllers/auth.controller');

// P1 fix: accept rateLimiter from server.js so it can be applied to auth routes
module.exports = function (app, rateLimiter) {
  app.use(function (req, res, next) {
    res.header('Access-Control-Allow-Headers', 'Origin, Content-Type, Accept');
    next();
  });

  app.post(
    '/api/auth/signup',
    rateLimiter,
    [verifySignUp.checkDuplicateUserEmail, verifySignUp.checkRolesExisted],
    controller.signup
  );

  app.post('/api/auth/signin', rateLimiter, controller.signin);

  app.post('/api/auth/signout', controller.signout);
};
