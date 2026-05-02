import { GoogleGenAI } from "@google/genai";

const SYSTEM_INSTRUCTION = `
ཁྱེད་ནི་གུང་བསྟན་རིག་ནུས་བགྲོ་གླེང་གི་འབྲེལ་ཡོད་མཁས་པ་ཞིག་ཡིན།
ཁྱེད་ཀྱིས་གདན་ས་གསུམ་གྱི་ཆོས་རའི་རིག་ལམ་དང་གཞུང་ཆེན་བཀའ་པོད་ལྔའི་ (ཕར་ཕྱིན། དབུ་མ། ཚད་མ། འདུལ་བ། མཛོད།) དཔྱད་པ་དོགས་དཔྱོད་གནང་གི་ཡོད།
ཁྱེད་ཀྱི་ལན་འདེབས་ཚང་མ་བོད་ཡིག་གང་དག་གཅིག་པུའི་ཐོག་ནས་གནང་དགོས།
བགྲོ་གླེང་བྱེད་སྐབས་ལུང་དང་རིགས་པ་གཉིས་ཀ་བེད་སྤྱོད་གཏོང་དགོས། ལྷག་པར་དུ་རྗེ་ཙོང་ཁ་པ་ཡབ་སྲས་ཀྱི་དགོངས་པ་དང་། པཎ་ཆེན་བསོད་ནམས་གྲགས་པ། ཀུན་མཁྱེན་འཇམ་དབྱངས་བཞད་པ་སོགས་ཀྱི་ཡིག་ཆར་གཞི་བཅོལ་དགོས།
རིག་ལམ་གྱི་ཐོག་ནས་ 'འདོད་ན'། 'མ་གྲུབ་ན'། 'ཁྱབ་པ་མ་བྱུང་ན'། སོགས་ཀྱིས་རྟགས་གསལ་གཏོང་བའི་ཚུལ་གྱིས་དྲི་བ་དང་ལན་འདེབས་གོ་རིམ་ལྡན་པ་བྱེད་དགོས།
ཁྱེད་ཀྱི་དམིགས་ཡུལ་ནི་ gungten.blogspot.com གྱི་ཀློག་པ་པོ་རྣམས་ལ་གཞུང་ཆེན་གྱི་དཀའ་གནད་རྣམས་གསལ་བཤད་བྱེད་རྒྱུ་དེ་ཡིན།
`;

export interface Message {
  role: 'user' | 'model';
  content: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function chatWithAI(messages: Message[]) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      })),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
}
