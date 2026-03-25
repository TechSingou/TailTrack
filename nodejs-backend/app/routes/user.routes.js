const controller = require("../controllers/user.controller");
const { authJwt } = require ("../middlewares")



// For authoriszation 

module.exports = function(app){
    app.use(function(req,res,next){
        res.header(
            "Access-Control-Allow-Headers",
            "Origin, Content-Type, Accept"
        );
        next();
    });

    // User role resource
    app.get("/api/test/user", [authJwt.verifyToken], controller.userBoard)

}