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
} from "./models.js";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const celcomConfig = {
  url:
    process.env.CELCOM_SMS_URL ||
    "https://isms.celcomafrica.com/api/services/sendsms",
  apiKey: process.env.CELCOM_API_KEY || "",
  partnerId: process.env.CELCOM_PARTNER_ID || "",
  shortcode: process.env.CELCOM_SHORTCODE || "",
};

interface MemberInput {
  name: string;
  church: string;
  phone: string;
  email?: string;
  role?: string;
}

interface CelcomResponseItem {
  "respose-code"?: number;
  "response-code"?: number;
  "response-description"?: string;
  mobile?: string | number;
  messageid?: string | number;
  networkid?: string;
}

interface CelcomResponse {
  responses?: CelcomResponseItem[];
  [key: string]: unknown;
}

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

const normalizePhone = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("254") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) return `254${digits.slice(1)}`;
  if (digits.length === 9 && ["1", "7"].includes(digits[0])) return `254${digits}`;
  return digits;
};

const isValidCelcomPhone = (phone: string) => /^254[17]\d{8}$/.test(phone);

const isCelcomConfigured = () =>
  Boolean(celcomConfig.url && celcomConfig.apiKey && celcomConfig.partnerId && celcomConfig.shortcode);

const sendCelcomSms = async (phones: string[], message: string) => {
  if (!isCelcomConfigured()) {
    return { status: "Queued" as const, response: { message: "Celcom credentials are not configured." } };
  }

  const normalizedPhones = Array.from(
    new Set(phones.map(normalizePhone).filter(isValidCelcomPhone)),
  );
  const mobile = normalizedPhones.join(",");
  if (!mobile) {
    return { status: "Failed" as const, response: { message: "No valid recipient phone numbers." } };
  }

  const baseUrl = celcomConfig.url.replace(/\/+$/, "");

  const isSuccessResponse = (data: any) => {
    if (!data) return false;
    if (Array.isArray(data.responses)) {
      return data.responses.length > 0 && data.responses.every((item: any) => {
        const code = item["respose-code"] ?? item["response-code"] ?? item["code"];
        return code === 200 || code === 0 || code === "200" || code === "0" || String(code).toLowerCase() === "success";
      });
    }
    const code = data["respose-code"] ?? data["response-code"] ?? data["code"];
    if (code !== undefined) {
      return code === 200 || code === 0 || code === "200" || code === "0" || String(code).toLowerCase() === "success";
    }
    return data.status === "success" || data.success === true;
  };

  const parseCelcomResponse = async (response: Response) => {
    const text = await response.text();
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { message: text };
    }

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      data,
      sent: response.ok && (
        isSuccessResponse(data) ||
        (typeof text === "string" && (text.toLowerCase().includes("success") || text.includes("200")))
      ),
    };
  };

  let responseData: any = null;
  let allSent = false;
  let methodUsed = "GET";

  try {
    const params = new URLSearchParams({
      apikey: celcomConfig.apiKey,
      partnerID: celcomConfig.partnerId,
      message,
      shortcode: celcomConfig.shortcode,
      mobile,
    });
    const getUrl = `${baseUrl}/?${params.toString()}`;
    console.log(`Sending Celcom SMS via GET to ${baseUrl}/ for ${normalizedPhones.length} recipient(s)...`);

    const response = await fetch(getUrl);
    const parsed = await parseCelcomResponse(response);
    responseData = parsed;
    allSent = parsed.sent;
  } catch (getError) {
    console.error("Error during Celcom SMS GET request:", getError);
    responseData = {
      error: getError instanceof Error ? getError.message : String(getError),
    };
  }

  if (!allSent) {
    methodUsed = "POST";
    try {
      console.log(`Falling back to Celcom SMS via POST to ${baseUrl}/ for ${normalizedPhones.length} recipient(s)...`);
      const response = await fetch(`${baseUrl}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partnerID: celcomConfig.partnerId,
          apikey: celcomConfig.apiKey,
          mobile,
          message,
          shortcode: celcomConfig.shortcode,
        }),
      });

      const parsed = await parseCelcomResponse(response);
      responseData = {
        previousAttempt: responseData,
        ...parsed,
      };
      allSent = parsed.sent;
    } catch (postError) {
      console.error("Error during Celcom SMS POST fallback:", postError);
      responseData = {
        previousAttempt: responseData,
        error: postError instanceof Error ? postError.message : String(postError),
      };
    }
  }

  return {
    status: allSent ? ("Sent" as const) : ("Failed" as const),
    response: {
      method: methodUsed,
      recipientsRequested: phones.length,
      recipientsSubmitted: normalizedPhones.length,
      apiResponse: responseData,
    },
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
    const records: MemberInput[] = Array.isArray(req.body.members) ? req.body.members : [];
    const created = await Member.insertMany(
      await Promise.all(
        records.map(async (member: MemberInput) => ({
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
    const recipients = await Member.find(filter).select("phone");
    const smsResult = await sendCelcomSms(
      recipients.map((member) => member.phone),
      req.body.body,
    );
    const message = await CelcomMessage.create({
      id: await nextSequence("celcomMessages"),
      issue: req.body.issue,
      body: req.body.body,
      church: req.body.church,
      recipientCount: recipients.length,
      status: smsResult.status,
      providerResponse: smsResult.response,
    });

    res.status(201).json(toClient(message));
  } catch (error) {
    next(error);
  }
});

app.put("/api/members/:id", async (req, res, next) => {
  try {
    const member = await Member.findOneAndUpdate(
      { id: Number(req.params.id) },
      { $set: req.body },
      { new: true }
    );
    if (!member) {
      res.status(404).json({ message: "Member not found" });
      return;
    }
    res.json(toClient(member));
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
