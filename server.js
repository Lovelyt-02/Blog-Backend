const express = require("express");
const Razorpay = require("razorpay");
const cors = require("cors");
const crypto = require("crypto");
const admin = require("firebase-admin");

// Initialize Firebase Admin
// In a production environment, use a service account key:
// const serviceAccount = require("./path/to/serviceAccountKey.json");
// admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
const db = admin.firestore();

const app = express();
app.use(express.json());
app.use(cors());

const razorpay = new Razorpay({
  key_id: "rzp_test_SYEp05kQpO38py",
  key_secret: "6JGzAhY9QCI2T21Q6a2VPtjY",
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
    .createHmac("sha256", "6JGzAhY9QCI2T21Q6a2VPtjY")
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