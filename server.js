require("dotenv").config();
const express = require("express");
const Razorpay = require("razorpay");
const cors = require("cors");
const crypto = require("crypto");
const admin = require("firebase-admin");

// Initialize Firebase Admin
const serviceAccount = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') : undefined,
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
const db = admin.firestore();

const app = express();
app.use(express.json());
app.use(cors());

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// 1️⃣ Create Order
app.post("/create-order", async (req, res) => {
  try {
    const options = {
      amount: 500 * 100, // Amount in paise (₹500.00)
      currency: "INR",
      receipt: "receipt#1",
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (err) {
    res.status(500).send(err);
  }
});

// 2️⃣ Verify Payment
app.post("/verify", async (req, res) => {
   console.log("🔥 VERIFY API HIT");
  console.log(req.body);
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    userId
  } = req.body;

  const generated_signature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(razorpay_order_id + "|" + razorpay_payment_id)
    .digest("hex");

  if (generated_signature === razorpay_signature) {

    // ✅ SAVE PAYMENT (using set with merge to handle new documents)
    await db.collection("payments").doc(userId).set({
      paid: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      userId: userId
    }, { merge: true });

    // ✅ UPDATE USER DETAILS
   await db.collection("users").doc(userId).set({
  isPaid: true,
}, { merge: true });

    res.json({ success: true });

  } else {
    res.status(400).json({ success: false });
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));