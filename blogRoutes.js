const router = require("express").Router();
const { getPosts, getPost, createPost, updatePost, deletePost, getCategories } = require("../controllers/blogController");
const { protect, authorize, optionalAuth } = require("../middleware/authMiddleware");

router.get ("/meta/categories", getCategories);
router.get ("/",        optionalAuth, getPosts);
router.get ("/:slug",   optionalAuth, getPost);
router.post("/",        protect, authorize("admin"), createPost);
router.put ("/:id",     protect, authorize("admin"), updatePost);
router.delete("/:id",   protect, authorize("admin"), deletePost);

module.exports = router;
