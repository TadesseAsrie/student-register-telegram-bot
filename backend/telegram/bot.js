import TelegramBot from "node-telegram-bot-api";
import pool from "../config/db.js";
import dotenv from "dotenv";

dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error(
    "CRITICAL ERROR: TELEGRAM_BOT_TOKEN missing from environment variables.",
  );
  process.exit(1);
}

const bot = new TelegramBot(token, { polling: true });
const session = new Map();

const STAGES = {
  NAME: 1,
  STUDENT_ID: 2,
  DEPT: 3,
  YEAR: 4,
  PHONE: 5,
  EMAIL: 6,
  CONFIRM: 7,
};

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  session.delete(chatId);
  bot.sendMessage(
    chatId,
    "Welcome to the Student Registration Bot! Type /register to start compiling your profile application.",
  );
});

bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  const helperText = `Available Utility Rules:\n/start - Initialize application\n/register - Begin multi-step form entry\n/profile - Fetch verified registration metadata\n/help - Context manual summary`;
  bot.sendMessage(chatId, helperText);
});

bot.onText(/\/register/, async (msg) => {
  const chatId = msg.chat.id;

  const [existing] = await pool.query(
    "SELECT * FROM students WHERE telegram_id = ?",
    [chatId.toString()],
  );
  if (existing.length > 0) {
    return bot.sendMessage(
      chatId,
      `You are already registered! Identification Number: ${existing[0].registration_number}. Type /profile to review details.`,
    );
  }

  session.set(chatId, { stage: STAGES.NAME });
  bot.sendMessage(chatId, "Step 1: Please enter your full contextual name.");
});

bot.onText(/\/profile/, async (msg) => {
  const chatId = msg.chat.id;
  try {
    const [rows] = await pool.query(
      "SELECT s.*, d.name as dept_name FROM students s LEFT JOIN departments d ON s.department_id = d.id WHERE s.telegram_id = ?",
      [chatId.toString()],
    );
    if (rows.length === 0) {
      return bot.sendMessage(
        chatId,
        "No system credentials resolved. Submit configuration details using the /register framework command.",
      );
    }
    const s = rows[0];
    const profile = `📋 *Student File Registry*:\n\n• Reg Number: ${s.registration_number}\n• Name: ${s.full_name}\n• ID number: ${s.student_id}\n• Department: ${s.dept_name || "Unassigned"}\n• Year: ${s.year_of_study}\n• Phone: ${s.phone}\n• Email: ${s.email}\n• Verified Timestamp: ${s.created_at}`;
    bot.sendMessage(chatId, profile, { parse_mode: "Markdown" });
  } catch (err) {
    bot.sendMessage(chatId, "Backend error fetching profile database payload.");
  }
});

bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text?.trim();

  if (!text || text.startsWith("/")) return;
  if (!session.has(chatId)) return;

  const state = session.get(chatId);

  switch (state.stage) {
    case STAGES.NAME:
      state.full_name = text;
      state.stage = STAGES.STUDENT_ID;
      bot.sendMessage(
        chatId,
        "Step 2: Enter unique Student ID identifier key.",
      );
      break;

    case STAGES.STUDENT_ID:
      const [rows] = await pool.query(
        "SELECT id FROM students WHERE student_id = ?",
        [text],
      );
      if (rows.length > 0) {
        return bot.sendMessage(
          chatId,
          "Error: Student ID already deployed in infrastructure. Re-enter alternate clean ID value:",
        );
      }
      state.student_id = text;

      const [depts] = await pool.query("SELECT id, name FROM departments");
      if (depts.length === 0) {
        state.department_id = null;
        state.stage = STAGES.YEAR;
        bot.sendMessage(
          chatId,
          "Step 4: Enter numeric Year of Study (e.g., 1, 2, 3, 4):",
        );
      } else {
        state.deptsList = depts;
        state.stage = STAGES.DEPT;
        const opts = depts.map((d, i) => `${i + 1}. ${d.name}`).join("\n");
        bot.sendMessage(
          chatId,
          `Step 3: Select Department index reference number:\n\n${opts}`,
        );
      }
      break;

    case STAGES.DEPT:
      const idx = parseInt(text) - 1;
      if (isNaN(idx) || idx < 0 || idx >= state.deptsList.length) {
        return bot.sendMessage(
          chatId,
          "Invalid mapping options parameter reference index selection. Choose structural item key value explicitly.",
        );
      }
      state.department_id = state.deptsList[idx].id;
      state.department_name = state.deptsList[idx].name;
      state.stage = STAGES.YEAR;
      bot.sendMessage(chatId, "Step 4: Enter numeric Year of Study:");
      break;

    case STAGES.YEAR:
      const y = parseInt(text);
      if (isNaN(y) || y < 1 || y > 7)
        return bot.sendMessage(
          chatId,
          "Provide standard range value parsing schema criteria constraints (1-7):",
        );
      state.year_of_study = y;
      state.stage = STAGES.PHONE;
      bot.sendMessage(
        chatId,
        "Step 5: Enter active Phone Connection details string:",
      );
      break;

    case STAGES.PHONE:
      state.phone = text;
      state.stage = STAGES.EMAIL;
      bot.sendMessage(
        chatId,
        "Step 6: Input structurally valid target Email string profile parameter validation object:",
      );
      break;

    case STAGES.EMAIL:
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text))
        return bot.sendMessage(
          chatId,
          "Syntax failure on dynamic processing regex constraints verification context. Provide safe valid email structure format string configuration pattern rules:",
        );
      state.email = text;
      state.stage = STAGES.CONFIRM;

      const confirmStr = `Verify Registry Application Pipeline Payload Profile:\n\n• Name: ${state.full_name}\n• ID: ${state.student_id}\n• Department: ${state.department_name || "N/A"}\n• Year: ${state.year_of_study}\n• Phone: ${state.phone}\n• Email: ${state.email}\n\nType "yes" explicitly to write transaction to permanent database layer storage parameters, or "no" to discard.`;
      bot.sendMessage(chatId, confirmStr);
      break;

    case STAGES.CONFIRM:
      if (text.toLowerCase() === "yes") {
        try {
          const regNum = `REG-${Date.now().toString().slice(-6)}`;
          const [ins] = await pool.query(
            "INSERT INTO students (registration_number, telegram_id, full_name, student_id, department_id, year_of_study, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [
              regNum,
              chatId.toString(),
              state.full_name,
              state.student_id,
              state.department_id,
              state.year_of_study,
              state.phone,
              state.email,
            ],
          );
          await pool.query(
            "INSERT INTO registration_logs (student_id, action) VALUES (?, ?)",
            [ins.insertId, "Telegram registration initialized and finalized"],
          );
          bot.sendMessage(
            chatId,
            `🎉 Registration Process Complete. Your assigned key is ${regNum}. Use command framework query index logic /profile to access files execution status tracking.`,
          );
        } catch (e) {
          bot.sendMessage(
            chatId,
            "Infrastructure error writing database changes.",
          );
        }
        session.delete(chatId);
      } else {
        bot.sendMessage(
          chatId,
          "Transaction cancelled. Application pipeline records flushed. Issue /register to restart standard wizard step sequence execution parameters.",
        );
        session.delete(chatId);
      }
      break;
  }
});

console.log(
  "🤖 Telegram runtime messaging polling execution context pipeline initialized.",
);
export default bot;
