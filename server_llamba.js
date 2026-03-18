const express = require('express');
const cors = require('cors');
const fs = require('fs');

const app = express();
app.use(cors()); // Cho phép web cũ gọi sang
app.use(express.json());

const PORT = 3001; 


const getKnowledge = () => {
    try {
        return fs.readFileSync('lab_data.json', 'utf8');
    } catch (e) {
        return "{}";
    }
};

app.post('/chat', async (req, res) => {
    const userMessage = req.body.message;
    const knowledge = getKnowledge();

    // Prompt ép AI học dữ liệu JSON
    const prompt = `
    <|begin_of_text|><|start_header_id|>system<|end_header_id|>
    Bạn là nữ Trợ lý ảo của ASIC Lab. 
    Nhiệm vụ: Trả lời câu hỏi dựa trên dữ liệu JSON dưới đây.
    DỮ LIỆU:
    ${knowledge}
    
    Yêu cầu: Trả lời ngắn gọn, tiếng Việt, thân thiện, dễ hiểu, vui vẻ.
    Nếu câu hỏi không liên quan đến dữ liệu, từ chối trả lời một cách lịch sự. 
    <|eot_id|><|start_header_id|>user<|end_header_id|>
    ${userMessage}
    <|eot_id|><|start_header_id|>assistant<|end_header_id|>
    `;

    try {
        // Gọi sang Ollama (đang chạy ngầm ở port 11434)
        const response = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: "llama3", 
                prompt: prompt,
                stream: false
            })
        });

        const data = await response.json();
        res.json({ reply: data.response });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Lỗi kết nối AI" });
    }
});
app.get('/', (req, res) => {
    res.send('<h1>AI đang chạy</h1>');
});
app.listen(PORT, () => {
    console.log(`✅ AI Server đang chạy tại: http://localhost:${PORT}`);
});
