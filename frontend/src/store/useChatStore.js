import { create } from "zustand";
import axiosInstance from "../lib/axios.js";

export const useChatStore = create((set) => ({
    messages: [],
    isLoading: false,

    sendMsg: async (prompt) => {
        try {
            set({ isLoading: true });

            set((state) => ({
                messages: [
                    ...state.messages,
                    {
                        sender: "user",
                        text: prompt,
                    },
                ],
            }));

            const res = await axiosInstance.post("/ai/chat", { message : prompt });

            set((state) => ({
                messages: [
                    ...state.messages,
                    {
                        sender: "ai",
                        text: res.data.message,
                    },
                ],
            }));
        } catch (error) {
            console.error(error);

            set((state) => ({
                messages: [
                    ...state.messages,
                    {
                        sender: "ai",
                        text: "Something went wrong!",
                    },
                ],
            }));
        } finally {
            set({ isLoading: false });
        }
    },
}));