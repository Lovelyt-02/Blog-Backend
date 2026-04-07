const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/auth");
const blogCtrl = require("../controller/blog.controller");

router.post("/", verifyToken, blogCtrl.createBlog);
router.get("/", blogCtrl.getBlogs);
router.put("/:id", verifyToken, blogCtrl.updateBlog);
router.delete("/:id", verifyToken, blogCtrl.deleteBlog);

module.exports = router;