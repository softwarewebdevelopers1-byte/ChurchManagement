import crypto from "node:crypto";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import {
  AgentDailyCount,
  AgentLink,
  CelcomMessage,
  Expense,
  Member,
  Tithe,
  nextSequence,
} from "./models.ts";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: clientOrigin }));
app.use(express.json());

const toClient = (doc: any) => {
  const item = doc.toObject ? doc.toObject() : doc;
  return {
    ...item,
    _id: undefined,
    __v: undefined,
    createdAt: item.createdAt?.toISOString?.() || item.createdAt,
    updatedAt: item.updatedAt?.toISOString?.() || item.updatedAt,
  };
};

const agentLinkToClient = (doc: any) => {
  const item = toClient(doc);
  const expiresAt = new Date(item.expiresAt);
  return {
    ...item,
    expiresAt: expiresAt.toISOString(),
    createdAt: item.createdAt,
    isExpired: expiresAt.getTime() < Date.now(),
    url: `${clientOrigin}/agent/${item.token}`,
  };
};

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/snapshot", async (_req, res, next) => {
  try {
    const [tithes, expenses, members, agentLinks, celcomMessages] = await Promise.all([
      Tithe.find().sort({ createdAt: -1 }),
      Expense.find().sort({ createdAt: -1 }),
      Member.find().sort({ createdAt: -1 }),
      AgentLink.find().sort({ createdAt: -1 }),
      CelcomMessage.find().sort({ createdAt: -1 }),
    ]);

    res.json({
      tithes: tithes.map(toClient),
      expenses: expenses.map(toClient),
      members: members.map(toClient),
      agentLinks: agentLinks.map(agentLinkToClient),
      celcomMessages: celcomMessages.map(toClient),
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/tithes", async (req, res, next) => {
  try {
    const tithe = await Tithe.create({ id: await nextSequence("tithes"), ...req.body });
    res.status(201).json(toClient(tithe));
  } catch (error) {
    next(error);
  }
});

app.delete("/api/tithes/:id", async (req, res, next) => {
  try {
    await Tithe.deleteOne({ id: Number(req.params.id) });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.post("/api/expenses", async (req, res, next) => {
  try {
    const expense = await Expense.create({ id: await nextSequence("expenses"), ...req.body });
    res.status(201).json(toClient(expense));
  } catch (error) {
    next(error);
  }
});

app.delete("/api/expenses/:id", async (req, res, next) => {
  try {
    await Expense.deleteOne({ id: Number(req.params.id) });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
});

app.post("/api/members", async (req, res, next) => {
  try {
    const member = await Member.create({ id: await nextSequence("members"), ...req.body });
    res.status(201).json(toClient(member));
  } catch (error) {
    next(error);
  }
});

app.post("/api/agent-links", async (req, res, next) => {
  try {
    const link = await AgentLink.create({
      id: await nextSequence("agentLinks"),
      token: crypto.randomUUID(),
      agentName: req.body.agentName,
      expiresAt: new Date(req.body.expiresAt),
    });
    res.status(201).json(agentLinkToClient(link));
  } catch (error) {
    next(error);
  }
});

app.post("/api/agent-links/:token/members", async (req, res, next) => {
  try {
    const link = await AgentLink.findOne({ token: req.params.token });
    if (!link || link.expiresAt.getTime() < Date.now()) {
      res.status(410).json({ message: "This agent registration link has expired." });
      return;
    }

    const today = new Date().toISOString().slice(0, 10);
    const records = Array.isArray(req.body.members) ? req.body.members : [];
    const created = await Member.insertMany(
      await Promise.all(
        records.map(async (member) => ({
          id: await nextSequence("members"),
          ...member,
          status: "Active",
          joinDate: today,
          registeredBy: link.agentName,
          registeredAt: new Date().toISOString(),
        })),
      ),
    );

    const expireAt = new Date();
    expireAt.setDate(expireAt.getDate() + 2);
    const dailyCount = await AgentDailyCount.findOneAndUpdate(
      { token: link.token, date: today },
      {
        $setOnInsert: {
          agentName: link.agentName,
          token: link.token,
          date: today,
          expireAt,
        },
        $inc: { count: created.length },
      },
      { new: true, upsert: true },
    );

    res.status(201).json({
      members: created.map(toClient),
      dailyCount: toClient(dailyCount),
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/celcom/messages", async (req, res, next) => {
  try {
    const filter =
      req.body.church === "All churches" ? {} : { church: req.body.church };
    const recipientCount = await Member.countDocuments(filter);
    const message = await CelcomMessage.create({
      id: await nextSequence("celcomMessages"),
      issue: req.body.issue,
      body: req.body.body,
      church: req.body.church,
      recipientCount,
      status: "Queued",
    });

    res.status(201).json(toClient(message));
  } catch (error) {
    next(error);
  }
});

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  res.status(500).json({ message: error.message });
});

const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/churchvault";

mongoose
  .connect(mongoUri)
  .then(() => {
    app.listen(port, () => {
      console.log(`ChurchVault API running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed", error);
    process.exit(1);
  });
