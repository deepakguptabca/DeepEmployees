import axios from "axios";
import { SYSTEM_PROMPT } from "../prompt/ai.prompt.js";
import dotenv from "dotenv"
import { getEmployeesData } from "../controllers/attend.controller.js";
dotenv.config();

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const now = new Date();

export const askGemini = async (prompt) => {
  try {
    const employeesData = await getEmployeesData();
    const response = await axios.post(
      `${GEMINI_URL}?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              {
                text: `${SYSTEM_PROMPT}
                User Request:${prompt}
                Today Date : ${now}
                employees Data : ${employeesData}`
              },
            ],
          },
        ],
      }
    );

    return response.data.candidates[0].content.parts[0].text;
  } catch (error) {
    console.log(error.response?.data || error.message);
    throw new Error("Gemini request failed");
  }
};