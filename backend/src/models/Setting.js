import mongoose from "mongoose";

const settingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    companyName: {
      type: String,
      default: "HAHU RENTALS",
    },
    supportEmail: {
      type: String,
      default: "tebie435@email.com",
    },
    supportPhone: {
      type: String,
      default: "+251 978 797 484",
    },
    headquarters: {
      type: String,
      default: "Bahir Dar, Ethiopia",
    },
    defaultCurrency: {
      type: String,
      enum: ["ETB", "USD"],
      default: "ETB",
    },
    addonPrices: {
      gps: { type: Number, default: 150, min: 0 },
      insurance: { type: Number, default: 350, min: 0 },
      childSeat: { type: Number, default: 100, min: 0 },
    },
    cancellationPolicyHours: {
      type: Number,
      default: 24,
      min: 0,
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

const Setting = mongoose.model("Setting", settingSchema);

export default Setting;
