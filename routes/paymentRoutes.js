const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  createOrder,
  verifyPayment,
  getPaymentConfig,
} = require("../controllers/paymentController");
const router = express.Router();

router.get("/config", getPaymentConfig);
router.post("/order", protect, createOrder);
router.post("/verify", protect, verifyPayment);

module.exports = router;