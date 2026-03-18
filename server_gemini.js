// server_gemini.js
require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(cors());
app.use(express.json());

// 1. CẤU HÌNH GEMINI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const modelName = "gemini-2.5-flash"; 

// 2. HÀM ĐỌC DỮ LIỆU LAB (Đọc realtime để dễ update)
const getLabContext = () => {
    try {
        const data = fs.readFileSync('lab_data.json', 'utf8');
        return data;
    } catch (e) {
        console.error("Lỗi đọc file lab_data.json:", e);
        return "Chưa có dữ liệu phòng Lab.";
    }
};

// 3. API CHAT
app.post('/chat', async (req, res) => {
    const userMessage = req.body.message;
    const labData = getLabContext();

    try {
        const model = genAI.getGenerativeModel({ 
            model: modelName,
            systemInstruction: {
                parts: [{ text: `
                Bạn là nữ Trợ lý AI chuyên nghiệp của ASIC Lab.
                Nhiệm vụ: Hỗ trợ thành viên phòng Lab dựa trên dữ liệu được cung cấp.
                
                DỮ LIỆU PHÒNG LAB (JSON):
                ${labData}
                
                YÊU CẦU TRẢ LỜI:
                - Trả lời vui vẻ, thân thiện, dễ hiểu, ngắn gọn, súc tích, đúng trọng tâm.
                - Nếu thông tin không có trong dữ liệu JSON, hãy nói khéo là không biết (không bịa đặt).
                - Luôn xưng hô lịch sự (Dạ/Vâng/Thưa).
                `}]
            }
        });

        // Tạo cuộc hội thoại (Chat Session)
        // Gemini hỗ trợ lưu lịch sử chat ngắn hạn rất tốt
        const chat = model.startChat({
            history: [
                // Có thể thêm lịch sử mẫu nếu muốn
            ],
        });

        const result = await chat.sendMessage(userMessage);
        const response = await result.response;
        const text = response.text();

        res.json({ reply: text });

    } catch (error) {
        console.error("Lỗi gọi Gemini:", error);
        res.status(500).json({ reply: "Xin lỗi, kết nối tới Gemini đang gặp sự cố!" });
    }
});

// 4. PHỤC VỤ GIAO DIỆN WEB (File index.html cũ)
app.get('/', (req, res) => {
    // Đảm bảo bạn vẫn để file index.html trong cùng thư mục
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`🚀 Server Gemini 2.5 đang chạy tại http://localhost:${PORT}`);
});