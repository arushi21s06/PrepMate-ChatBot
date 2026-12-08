# ✦ PrepMate – AI-Powered Interview Preparation Partner

<p align="center">
  <strong>Prepare Confidently. Practice Smartly. Get Hired.</strong>
</p>

<p align="center">
  An AI-powered interview preparation platform designed to help students build confidence, strengthen technical knowledge, and improve their interview performance.
</p>

---

## 🚀 About the Project

**PrepMate** is an AI-powered interview preparation chatbot that helps students prepare for technical and HR interviews through interactive conversations, AI-generated questions, answer evaluation, and mock interview simulations.

Powered by Google's Gemini AI, PrepMate provides personalized guidance, instant feedback, and a convenient learning environment to make interview preparation smarter and more effective.

Whether you are preparing for your first placement interview or improving your existing interview skills, PrepMate is your personal preparation partner.

## ✨ Key Features

### 💬 1. AI Student Assistant
- Interactive AI-powered chatbot.
- Get answers to technical and career-related questions.
- Understand programming concepts and interview topics.
- Receive instant AI-generated explanations and guidance.

### 🎯 2. Interview Preparation
- Prepare for Technical and HR interviews.
- Generate interview questions based on topics or job roles.
- Choose your preferred difficulty level.
- Submit answers and receive AI-powered evaluation and feedback.

### 🎤 3. AI Mock Interview
- Experience an interactive interview simulation.
- Practice answering questions one by one.
- Choose interview type, topic, difficulty, and number of questions.
- Receive personalized feedback for every answer.
- View an overall performance report after completing the interview.

### 👤 4. Personalized User Profile
- Create and manage your personal profile.
- Set your target job role.
- Select preferred interview type.
- Choose your preparation difficulty level.
- Save preferences using browser local storage.

### 🎨 5. Modern User Interface
- Clean and responsive dashboard.
- Interactive sidebar navigation.
- Modern dark-themed interface.
- Smooth transitions and hover effects.
- Easy-to-use chat interface.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web application framework |
| Google Gemini API | AI-powered responses and evaluations |
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend interactions |
| Marked.js | Markdown rendering |
| Highlight.js | Code syntax highlighting |
| Local Storage | Saving user profile preferences |

---

## 📂 Project Structure

```text
PrepMate-ChatBot/
│
├── app.py
├── check_models.py
├── requirements.txt
├── .gitignore
│
├── templates/
│   └── index.html
│
├── static/
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       └── script.js
│
└── README.md
```

---

## ⚙️ Installation & Setup

Follow these steps to run PrepMate locally.

### 1. Clone the Repository

```bash
git clone https://github.com/arushi21s06/PrepMate-ChatBot.git
```

### 2. Navigate to the Project Directory

```bash
cd PrepMate-ChatBot
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

### 4. Activate the Virtual Environment

**Windows:**

```bash
venv\Scripts\activate
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Configure Environment Variables

Create a `.env` file in the root directory and add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace `your_gemini_api_key` with your actual API key.

### 7. Run the Application

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000
```

You're ready to start preparing with PrepMate!

---

## 🎯 Project Objectives

- Make interview preparation more accessible to students.
- Provide AI-powered assistance for technical and HR interviews.
- Help students understand concepts and practice interview questions.
- Improve answer quality through personalized feedback.
- Build confidence through realistic mock interview experiences.

---

## 🔮 Future Enhancements

- Resume-based personalized interview preparation.
- Interview history and progress tracking.
- Advanced performance analytics.
- More personalized AI recommendations.
- Additional interview categories and preparation resources.

---

## 🔐 Security Note

- API keys are stored in environment variables.
- The `.env` file is excluded from version control.
- Never publish your API keys or other sensitive credentials.

---

## 👩‍💻 Developer

**Arushi Singh**

- GitHub: [@arushi21s06](https://github.com/arushi21s06)
- Project: [PrepMate – AI Interview Preparation Chatbot](https://github.com/arushi21s06/PrepMate-ChatBot)

---

<p align="center">
  <strong>✦ PrepMate – Prepare Confidently. Practice Smartly. Get Hired.</strong>
  <br>
  Made with passion to make interview preparation smarter.
</p>