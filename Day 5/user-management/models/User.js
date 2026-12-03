const mongoose = require("mongoose");

// Keep the stored role limited to the two roles used by this example.
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    age: {
      type: Number,
      required: true,
      min: 1
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["Admin", "User"],
      default: "User"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
