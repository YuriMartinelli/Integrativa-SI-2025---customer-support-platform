import mongoose, { Schema, Document } from "mongoose";

// ===== CUSTOMER MODEL =====
export interface ICustomer extends Document {
  _id: mongoose.Types.ObjectId;
  userId: string; // Reference to the user/company using the platform
  email: string;
  name: string;
  phone?: string;
  channels: {
    whatsapp?: string;
    email?: string;
    website?: string;
  };
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

const customerSchema = new Schema<ICustomer>(
  {
    userId: { type: String, required: true, index: true },
    email: { type: String, required: true },
    name: { type: String, required: true },
    phone: String,
    channels: {
      whatsapp: String,
      email: String,
      website: String,
    },
    metadata: Schema.Types.Mixed,
  },
  { timestamps: true }
);

export const Customer =
  mongoose.models.Customer || mongoose.model<ICustomer>("Customer", customerSchema);

// ===== INTERACTION MODEL =====
export interface IInteraction extends Document {
  _id: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  userId: string; // Support agent ID
  channel: "whatsapp" | "email" | "website" | "chat";
  message: string;
  sender: "customer" | "agent";
  metadata?: {
    messageId?: string;
    attachments?: string[];
    sentiment?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const interactionSchema = new Schema<IInteraction>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    userId: { type: String, required: true, index: true },
    channel: { type: String, enum: ["whatsapp", "email", "website", "chat"], required: true },
    message: { type: String, required: true },
    sender: { type: String, enum: ["customer", "agent"], required: true },
    metadata: Schema.Types.Mixed,
  },
  { timestamps: true }
);

export const Interaction =
  mongoose.models.Interaction || mongoose.model<IInteraction>("Interaction", interactionSchema);

// ===== TICKET MODEL =====
export interface ITicket extends Document {
  _id: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  userId: string; // Assigned support agent
  title: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  channel: "whatsapp" | "email" | "website" | "chat";
  tags?: string[];
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ticketSchema = new Schema<ITicket>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ["open", "in_progress", "resolved", "closed"],
      default: "open",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    channel: { type: String, enum: ["whatsapp", "email", "website", "chat"], required: true },
    tags: [String],
    resolvedAt: Date,
  },
  { timestamps: true }
);

export const Ticket =
  mongoose.models.Ticket || mongoose.model<ITicket>("Ticket", ticketSchema);

// ===== CONTEXTUAL SUMMARY MODEL =====
export interface IContextualSummary extends Document {
  _id: mongoose.Types.ObjectId;
  customerId: mongoose.Types.ObjectId;
  summary: string;
  keyIssues: string[];
  sentiment: "positive" | "neutral" | "negative";
  urgency: "low" | "medium" | "high";
  suggestedActions?: string[];
  lastUpdated: Date;
  createdAt: Date;
}

const contextualSummarySchema = new Schema<IContextualSummary>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", required: true, unique: true },
    summary: { type: String, required: true },
    keyIssues: [String],
    sentiment: { type: String, enum: ["positive", "neutral", "negative"], default: "neutral" },
    urgency: { type: String, enum: ["low", "medium", "high"], default: "medium" },
    suggestedActions: [String],
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const ContextualSummary =
  mongoose.models.ContextualSummary ||
  mongoose.model<IContextualSummary>("ContextualSummary", contextualSummarySchema);

// ===== SUPPORT METRICS MODEL =====
export interface ISupportMetrics extends Document {
  _id: mongoose.Types.ObjectId;
  userId: string; // Support agent
  date: Date;
  ticketsResolved: number;
  averageResolutionTime: number; // in minutes
  firstContactResolution: number; // percentage
  customerSatisfaction: number; // NPS score
  ticketsActive: number;
  createdAt: Date;
}

const supportMetricsSchema = new Schema<ISupportMetrics>(
  {
    userId: { type: String, required: true, index: true },
    date: { type: Date, default: Date.now, index: true },
    ticketsResolved: { type: Number, default: 0 },
    averageResolutionTime: { type: Number, default: 0 },
    firstContactResolution: { type: Number, default: 0 },
    customerSatisfaction: { type: Number, default: 0 },
    ticketsActive: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const SupportMetrics =
  mongoose.models.SupportMetrics ||
  mongoose.model<ISupportMetrics>("SupportMetrics", supportMetricsSchema);

