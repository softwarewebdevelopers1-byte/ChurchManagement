import mongoose, { Schema } from "mongoose";

const churches = ["Gatei Church", "Ituru church", "Wamwangi church", "Mbichi church"];

const counterSchema = new Schema({
  _id: { type: String, required: true },
  sequence: { type: Number, default: 0 },
});

export const Counter = mongoose.model("Counter", counterSchema);

export const nextSequence = async (name: string) => {
  const counter = await Counter.findByIdAndUpdate(
    name,
    { $inc: { sequence: 1 } },
    { new: true, upsert: true },
  );
  return counter.sequence;
};

const titheSchema = new Schema(
  {
    id: { type: Number, unique: true },
    name: { type: String, required: true },
    type: { type: String, required: true },
    amount: { type: Number, required: true },
    date: { type: String, required: true },
    method: { type: String, required: true },
    service: { type: String, required: true },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

const expenseSchema = new Schema(
  {
    id: { type: Number, unique: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    amount: { type: Number, required: true },
    date: { type: String, required: true },
    approver: { type: String, default: "" },
    safaricomNumber: { type: String, default: "" },
    receipt: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true },
);

const memberSchema = new Schema(
  {
    id: { type: Number, unique: true },
    name: { type: String, required: true },
    church: { type: String, enum: churches, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: "" },
    joinDate: { type: String, required: true },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    role: { type: String, default: "Member" },
    registeredBy: { type: String },
    registeredAt: { type: String },
  },
  { timestamps: true },
);

const agentLinkSchema = new Schema(
  {
    id: { type: Number, unique: true },
    token: { type: String, unique: true, required: true },
    agentName: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

const agentDailyCountSchema = new Schema(
  {
    agentName: { type: String, required: true },
    token: { type: String, required: true },
    date: { type: String, required: true },
    count: { type: Number, default: 0 },
    expireAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

agentDailyCountSchema.index({ token: 1, date: 1 }, { unique: true });

const celcomMessageSchema = new Schema(
  {
    id: { type: Number, unique: true },
    issue: { type: String, required: true },
    body: { type: String, required: true },
    church: { type: String, required: true },
    status: { type: String, enum: ["Queued", "Sent", "Failed"], default: "Queued" },
    recipientCount: { type: Number, default: 0 },
    providerResponse: { type: Schema.Types.Mixed },
  },
  { timestamps: true },
);

export const Tithe = mongoose.model("Tithe", titheSchema);
export const Expense = mongoose.model("Expense", expenseSchema);
export const Member = mongoose.model("Member", memberSchema);
export const AgentLink = mongoose.model("AgentLink", agentLinkSchema);
export const AgentDailyCount = mongoose.model("AgentDailyCount", agentDailyCountSchema);
export const CelcomMessage = mongoose.model("CelcomMessage", celcomMessageSchema);
