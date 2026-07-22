import { useState } from "react"
import { IoSend } from "react-icons/io5";
import { ImCross } from "react-icons/im";
import { useChatStore } from "../store/useChatStore";
import { Loader2 } from 'lucide-react';

const Ai = () => {

    const [chatBox, setChatBox] = useState(false)
    const [prompt, setPrompt] = useState("")
    const {messages,sendMsg,isLoading} = useChatStore();

    const handleChat = async (e) => {
        e.preventDefault();
    
        if (!prompt.trim()) return;
    
        await sendMsg(prompt);
        setPrompt("");
    };

    return (
        <div className='relative'>

            {chatBox ? (

                <div className='hidden md:block absolute bottom-10 right-20'>
                    <button onClick={() => setChatBox(!chatBox)}>
                        <img className='size-15 hover:scale-120 hover:cursor-pointer hover:transition-all' src="/ai.webp" alt="ai image" />
                    </button>
                </div>
            ) : (

                <div className='hidden md:block absolute p-2 bottom-4 right-20  border-gray-800 shadow rounded-xl w-90 h-100' >
                    <div className="flex justify-center items-center gap-2">
                        <div className="w-full rounded-xl h-10 bg-gradient-to-r from-[#7C6CF8] to-[#FF6AC1] text-white flex items-center justify-center">Ai ChatBot</div>
                        <div>
                            <ImCross onClick={() => { setChatBox(!chatBox) }} className="text-red-800 cursor-pointer" />
                        </div>
                    </div>

                    <div className="flex flex-col h-[320px] overflow-y-auto p-2 gap-2">

                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`max-w-[80%] p-2 rounded-lg ${msg.sender === "user"
                                    ? "bg-blue-500 text-white self-end"
                                    : "bg-gray-200 text-black self-start"
                                    }`}
                            >
                                {msg.text}
                            </div>
                        ))}

                    </div>

                    <form onSubmit={handleChat}>
                        <div className="absolute bottom-0 flex flex-row justify-center items-center gap-2 p-1 w-full">
                            <input className="border-gray-400 shadow-xl h-8 p-1 border rounded-md w-full" type="text" value={prompt} onChange={(e) => setPrompt(e.target.value)} />

                            {isLoading?
                            (<Loader2 className="animate-spin size-5" /> ) : 
                            (  <button type="submit" className="border rounded-2xl p-1 text-center cursor-pointer">
                                < IoSend className="text-[#7C6CF8] text-2xl" />
                            </button>)}
                          


                        </div>
                    </form>



                </div>
            )
            }

        </div>

    )
}

export default Ai