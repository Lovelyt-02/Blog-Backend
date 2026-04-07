const Blog = require("../models/Blogs");

// ✅ Create Blog
exports.createBlog = async (req, res) => {
  try {
    const { title, content, imageUrl } = req.body;

    const blog = await Blog.create({
      title,
      content,
      imageUrl,
      authorId: req.user.uid,
      authorEmail: req.user.email,
    });

    res.json(blog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get All Blogs
exports.getBlogs = async (req, res) => {
  const blogs = await Blog.find().sort({ createdAt: -1 });
  res.json(blogs);
};

// ✅ Update Blog (only owner)
exports.updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (blog.authorId !== req.user.uid) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const updated = await Blog.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Delete Blog
exports.deleteBlog = async (req, res) => {
  const blog = await Blog.findById(req.params.id);

  if (blog.authorId !== req.user.uid) {
    return res.status(403).json({ message: "Not allowed" });
  }

  await blog.deleteOne();
  res.json({ message: "Deleted" });
};