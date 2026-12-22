// const {getproducts, getproductById, createProduct, updateProduct,deleteProduct} = require('../controllers/productController')
// require('dotenv').config()
const Product = require("../model/Product");
const cloudinary = require("../config/cloudinary");

const getproducts = async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const getproductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, imageUrl: bodyImageUrl } = req.body;
    let imageUrl = bodyImageUrl || "";
    
    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path);
        imageUrl = result.secure_url;
      } catch (cloudErr) {
        console.warn("Cloudinary upload failed, using fallback:", cloudErr.message);
        if (!imageUrl) {
          imageUrl = "/shopNest.jpg";
        }
      }
    }

    if (!imageUrl) {
      imageUrl = "/shopNest.jpg";
    }
    
    const product = new Product({
      name,
      description,
      price: Number(price) || 0,
      category: category || "General",
      stock: Number(stock) || 0,
      imageUrl
    });

    const savedProduct = await product.save();
    res.status(201).json({ message: "Product created successfully", savedProduct });
    
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ message: error.message || "Server error while creating product" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { name, description, price, category, stock, imageUrl: bodyImageUrl } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.name = name || product.name;
    product.description = description || product.description;
    if (price !== undefined) product.price = Number(price);
    if (category) product.category = category;
    if (stock !== undefined) product.stock = Number(stock);
    if (bodyImageUrl) product.imageUrl = bodyImageUrl;

    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path);
        product.imageUrl = result.secure_url;
      } catch (cloudErr) {
        console.warn("Cloudinary upload error during update:", cloudErr.message);
      }
    }

    const updatedProduct = await product.save();
    return res.json(updatedProduct);
  } catch (error) {
    console.error("Error updating product:", error);
    return res.status(500).json({ message: error.message || "Server error" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await product.deleteOne();
      res.json({ message: "Product removed" });
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getproducts, getproductById, createProduct, deleteProduct, updateProduct };
