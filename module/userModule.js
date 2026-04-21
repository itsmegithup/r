import mongoose, { Schema } from "mongoose";


const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    serverIp: {
      type: String,
    
    },

    serverUsername: {
      type: String,
    
    },

    serverPassword: {
      type: String,
    
    },

    isHybrid: {
      type: Boolean,
      default: false,
    },

    clientServerLocation: {
      type: String,

    },
  },
  {
    timestamps: true,
  }
);

export const UserModel = mongoose.model("User", userSchema);