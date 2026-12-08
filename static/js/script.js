// ==========================================
// PrepMate - JAVASCRIPT
// ==========================================


// ==========================================
// SESSION MANAGEMENT
// ==========================================

let sessionId = sessionStorage.getItem("prepmateSession");

if (!sessionId) {
    sessionId = "chat_" + Date.now() + "_" +
        Math.random().toString(36).substring(2, 9);

    sessionStorage.setItem("prepmateSession", sessionId);
}


// ==========================================
// HTML ELEMENTS
// ==========================================

const chatArea = document.getElementById("chatArea");
const messages = document.getElementById("messages");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const welcomeScreen = document.getElementById("welcomeScreen");


// ==========================================
// MOCK INTERVIEW STATE
// ==========================================

let mockQuestions = [];
let mockCurrentIndex = 0;
let mockScores = [];
let mockFeedbackHistory = [];
let mockInterviewType = "";
let mockTotalQuestions = 0;


// ==========================================
// USER PROFILE STATE
// ==========================================

let userProfile = {
    name: "Student",
    email: "",
    targetRole: "",
    interviewType: "Technical",
    difficulty: "Beginner"
};


// ==========================================
// PROFILE MANAGEMENT
// ==========================================

function loadProfile() {

    try {

        const savedProfile = localStorage.getItem("prepmateProfile");

        if (savedProfile) {

            const parsedProfile = JSON.parse(savedProfile);

            userProfile = {
                ...userProfile,
                ...parsedProfile
            };

        }

    } catch (error) {

        console.error("Unable to load profile:", error);

    }

    displayProfile();
    applyProfilePreferences();

}


// ==========================================
// DISPLAY PROFILE INFORMATION
// ==========================================

function displayProfile() {

    const name = userProfile.name || "Student";

    const firstLetter = name.charAt(0).toUpperCase();

    document.getElementById("profileName").value = name;

    document.getElementById("profileEmail").value =
        userProfile.email || "";

    document.getElementById("profileTargetRole").value =
        userProfile.targetRole || "";

    document.getElementById("profileInterviewType").value =
        userProfile.interviewType || "Technical";

    document.getElementById("profileDifficulty").value =
        userProfile.difficulty || "Beginner";


    // Sidebar information

    document.getElementById("sidebarUserName").textContent = name;

    document.getElementById("sidebarUserRole").textContent =
        userProfile.targetRole || "PrepMate User";

    document.getElementById("sidebarAvatar").textContent =
        firstLetter;


    // Profile welcome message

    document.getElementById("profileWelcomeName").textContent =
        name.split(" ")[0];


    // Profile avatars

    document.getElementById("profileLargeAvatar").textContent =
        firstLetter;


    // Overview cards

    document.getElementById("profileRoleDisplay").textContent =
        userProfile.targetRole || "Not specified";

    document.getElementById("profileTypeDisplay").textContent =
        userProfile.interviewType || "Technical";

    document.getElementById("profileDifficultyDisplay").textContent =
        userProfile.difficulty || "Beginner";

}


// ==========================================
// SAVE PROFILE
// ==========================================

function saveProfile(event) {

    event.preventDefault();

    const name = document.getElementById("profileName").value.trim();

    const email = document.getElementById("profileEmail").value.trim();

    const targetRole = document.getElementById("profileTargetRole").value.trim();

    const interviewType = document.getElementById("profileInterviewType").value;

    const difficulty = document.getElementById("profileDifficulty").value;


    if (!name) {

        alert("Please enter your name.");

        return;

    }


    userProfile = {

        name: name,
        email: email,
        targetRole: targetRole,
        interviewType: interviewType,
        difficulty: difficulty

    };


    try {

        localStorage.setItem(
            "prepmateProfile",
            JSON.stringify(userProfile)
        );

        displayProfile();

        applyProfilePreferences();

        const message = document.getElementById("profileSaveMessage");

        message.textContent = "✓ Profile saved successfully!";

        message.style.color = "#22c55e";

        setTimeout(() => {

            message.textContent = "";

        }, 3000);

    } catch (error) {

        console.error("Profile saving error:", error);

        alert("Unable to save your profile. Please try again.");

    }

}


// ==========================================
// APPLY PROFILE PREFERENCES
// ==========================================

function applyProfilePreferences() {

    const interviewType = document.getElementById("interviewType");

    const interviewDifficulty = document.getElementById("interviewDifficulty");

    const mockType = document.getElementById("mockInterviewType");

    const mockDifficulty = document.getElementById("mockInterviewDifficulty");


    const preferredType = userProfile.interviewType;

    const preferredDifficulty = userProfile.difficulty;


    if (preferredType === "Technical" || preferredType === "HR") {

        interviewType.value = preferredType;

        mockType.value = preferredType;

    }

    interviewDifficulty.value = preferredDifficulty;

    mockDifficulty.value = preferredDifficulty;


    // Automatically use the target job role as a suggested topic.

    if (userProfile.targetRole) {

        document.getElementById("interviewTopic").placeholder =
            userProfile.targetRole;

        document.getElementById("mockInterviewTopic").placeholder =
            userProfile.targetRole;

    }

}


// ==========================================
// INITIALIZE PROFILE
// ==========================================

loadProfile();


// ==========================================
// SAFE MARKDOWN RENDERING
// ==========================================

function renderMarkdown(text) {

    if (typeof marked === "undefined") {
        return escapeHTML(text);
    }

    const rawHTML = marked.parse(text);

    const parser = new DOMParser();

    const doc = parser.parseFromString(rawHTML, "text/html");

    const dangerousTags = [
        "script", "iframe", "object", "embed",
        "form", "style", "link", "meta"
    ];

    dangerousTags.forEach(tag => {

        doc.querySelectorAll(tag).forEach(element => {
            element.remove();
        });

    });

    doc.querySelectorAll("*").forEach(element => {

        [...element.attributes].forEach(attribute => {

            const name = attribute.name.toLowerCase();

            const value = attribute.value.trim().toLowerCase();

            if (name.startsWith("on")) {
                element.removeAttribute(attribute.name);
            }

            if (
                ["href", "src", "xlink:href"].includes(name) &&
                /^(javascript|data|vbscript):/.test(value)
            ) {

                element.removeAttribute(attribute.name);

            }

        });

    });

    return doc.body.innerHTML;

}


// ==========================================
// ESCAPE HTML
// ==========================================

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


// ==========================================
// COPY CODE
// ==========================================

async function copyCode(button, code) {

    try {

        await navigator.clipboard.writeText(code);

        button.textContent = "✓ Copied!";

        button.classList.add("copied");

        setTimeout(() => {

            button.textContent = "Copy";

            button.classList.remove("copied");

        }, 2000);

    } catch (error) {

        console.error("Copy failed:", error);

        button.textContent = "Copy failed";

        setTimeout(() => {

            button.textContent = "Copy";

        }, 2000);

    }

}


// ==========================================
// COPY COMPLETE AI RESPONSE
// ==========================================

async function copyResponse(button, messageText) {

    try {

        const responseClone = messageText.cloneNode(true);

        responseClone.querySelectorAll(".code-block-header").forEach(header => {
            header.remove();
        });

        const responseText = responseClone.innerText.trim();

        await navigator.clipboard.writeText(responseText);

        button.textContent = "✓ Copied!";

        button.classList.add("copied");

        setTimeout(() => {

            button.textContent = "Copy Response";

            button.classList.remove("copied");

        }, 2000);

    } catch (error) {

        console.error("Copy response failed:", error);

        button.textContent = "Copy failed";

        setTimeout(() => {

            button.textContent = "Copy Response";

        }, 2000);

    }

}


// ==========================================
// CODE BLOCK BUTTONS
// ==========================================

function addCodeButtons(container) {

    const codeBlocks = container.querySelectorAll("pre");

    codeBlocks.forEach(pre => {

        if (pre.parentElement.classList.contains("code-block-wrapper")) {
            return;
        }

        const code = pre.querySelector("code");

        if (!code) {
            return;
        }

        const languageClass = [...code.classList].find(className =>
            className.startsWith("language-")
        );

        let language = languageClass
            ? languageClass.replace("language-", "")
            : "code";

        const languageNames = {

            "js": "JAVASCRIPT",
            "javascript": "JAVASCRIPT",
            "py": "PYTHON",
            "python": "PYTHON",
            "cpp": "C++",
            "c++": "C++",
            "c": "C",
            "java": "JAVA",
            "html": "HTML",
            "css": "CSS",
            "sql": "SQL",
            "php": "PHP",
            "typescript": "TYPESCRIPT",
            "ts": "TYPESCRIPT",
            "json": "JSON",
            "bash": "BASH",
            "shell": "SHELL",
            "powershell": "POWERSHELL"

        };

        const displayLanguage =
            languageNames[language.toLowerCase()] ||
            language.toUpperCase();

        const wrapper = document.createElement("div");

        wrapper.className = "code-block-wrapper";

        Object.assign(wrapper.style, {

            margin: "18px 0",
            borderRadius: "10px",
            overflow: "hidden",
            border: "1px solid #334155",
            background: "#0f172a"

        });

        const header = document.createElement("div");

        header.className = "code-block-header";

        Object.assign(header.style, {

            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 14px",
            background: "#1e293b",
            borderBottom: "1px solid #334155"

        });

        const languageLabel = document.createElement("span");

        languageLabel.className = "code-language";

        languageLabel.textContent = displayLanguage;

        const copyButton = document.createElement("button");

        copyButton.className = "copy-code-btn";

        copyButton.textContent = "Copy";

        copyButton.type = "button";

        Object.assign(copyButton.style, {

            padding: "5px 13px",
            border: "1px solid #64748b",
            borderRadius: "6px",
            background: "#334155",
            color: "#ffffff",
            cursor: "pointer",
            fontSize: "12px"

        });

        copyButton.addEventListener("click", () => {

            copyCode(copyButton, code.textContent);

        });

        header.appendChild(languageLabel);

        header.appendChild(copyButton);

        pre.parentNode.insertBefore(wrapper, pre);

        wrapper.appendChild(header);

        wrapper.appendChild(pre);

        Object.assign(pre.style, {

            margin: "0",
            padding: "16px",
            borderRadius: "0",
            overflowX: "auto",
            background: "#0f172a"

        });

        code.style.fontSize = "13px";

        code.style.lineHeight = "1.7";

    });

}


// ==========================================
// SEND CHAT MESSAGE
// ==========================================

async function sendMessage() {

    const message = userInput.value.trim();

    if (!message || sendBtn.disabled) {
        return;
    }

    welcomeScreen.style.display = "none";

    addMessage(message, "user");

    userInput.value = "";

    userInput.style.height = "auto";

    sendBtn.disabled = true;

    const typing = document.createElement("div");

    typing.className = "typing";

    typing.id = "typingIndicator";

    typing.textContent = "✦ PrepMate is thinking...";

    messages.appendChild(typing);

    scrollToBottom();

    try {

        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                message: message,

                session_id: sessionId

            })

        });

        const data = await response.json();

        removeTypingIndicator();

        if (!response.ok) {

            throw new Error(data.error || "Something went wrong.");

        }

        addMessage(data.reply, "bot");

    } catch (error) {

        removeTypingIndicator();

        addMessage(
            "Sorry, I couldn't process your request. " + error.message,
            "bot"
        );

        console.error("Chat error:", error);

    } finally {

        sendBtn.disabled = false;

        userInput.focus();

        scrollToBottom();

    }

}


// ==========================================
// REMOVE TYPING INDICATOR
// ==========================================

function removeTypingIndicator() {

    const indicator = document.getElementById("typingIndicator");

    if (indicator) {
        indicator.remove();
    }

}


// ==========================================
// DISPLAY CHAT MESSAGES
// ==========================================

function addMessage(text, sender) {

    const messageDiv = document.createElement("div");

    messageDiv.className = `message ${sender}`;

    const avatar = document.createElement("div");

    avatar.className = "message-avatar";

    avatar.textContent = sender === "user" ? "👤" : "✦";

    const content = document.createElement("div");

    content.className = "message-content";

    const name = document.createElement("div");

    name.className = "message-name";

    name.textContent = sender === "user" ? "You" : "PrepMate";

    const messageText = document.createElement("div");

    messageText.className = "message-text";

    if (sender === "bot") {

        messageText.innerHTML = renderMarkdown(text);

        if (typeof hljs !== "undefined") {

            messageText.querySelectorAll("pre code").forEach(block => {

                hljs.highlightElement(block);

            });

        }

        addCodeButtons(messageText);

    } else {

        messageText.textContent = text;

    }

    content.appendChild(name);

    content.appendChild(messageText);

    if (sender === "bot") {

        const responseActions = document.createElement("div");

        responseActions.className = "response-actions";

        responseActions.style.marginTop = "12px";

        const copyResponseButton = document.createElement("button");

        copyResponseButton.type = "button";

        copyResponseButton.className = "copy-response-btn";

        copyResponseButton.textContent = "Copy Response";

        Object.assign(copyResponseButton.style, {

            padding: "7px 13px",
            border: "1px solid #cbd5e1",
            borderRadius: "7px",
            background: "transparent",
            color: "inherit",
            cursor: "pointer",
            fontSize: "12px",
            transition: "all 0.2s ease"

        });

        copyResponseButton.addEventListener("click", () => {

            copyResponse(copyResponseButton, messageText);

        });

        responseActions.appendChild(copyResponseButton);

        content.appendChild(responseActions);

    }

    messageDiv.appendChild(avatar);

    messageDiv.appendChild(content);

    messages.appendChild(messageDiv);

    scrollToBottom();

}


// ==========================================
// SUGGESTED PROMPTS
// ==========================================

function sendSuggestion(text) {

    userInput.value = text;

    sendMessage();

}


// ==========================================
// CLEAR CHAT
// ==========================================

async function clearChat() {

    try {

        const response = await fetch("/clear", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                session_id: sessionId

            })

        });

        if (!response.ok) {

            throw new Error("Unable to clear conversation.");

        }

        messages.innerHTML = "";

        welcomeScreen.style.display = "block";

        userInput.value = "";

        userInput.focus();

    } catch (error) {

        console.error("Clear chat error:", error);

        alert("Unable to clear chat. Please try again.");

    }

}


// ==========================================
// ENTER KEY SUPPORT
// ==========================================

function handleKeyPress(event) {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();

        sendMessage();

    }

}


// ==========================================
// AUTO RESIZE TEXTAREA
// ==========================================

userInput.addEventListener("input", function () {

    this.style.height = "auto";

    this.style.height = Math.min(this.scrollHeight, 120) + "px";

});


// ==========================================
// AUTO SCROLL
// ==========================================

function scrollToBottom() {

    chatArea.scrollTop = chatArea.scrollHeight;

}


// ==========================================
// SECTION NAVIGATION
// ==========================================

function showSection(section) {

    const sections = {

        profile: document.getElementById("profileSection"),

        chat: document.getElementById("chatSection"),

        interview: document.getElementById("interviewSection"),

        mockInterview: document.getElementById("mockInterviewSection")

    };

    const navigation = {

        profile: document.getElementById("profileNav"),

        chat: document.getElementById("chatNav"),

        interview: document.getElementById("interviewNav"),

        mockInterview: document.getElementById("mockInterviewNav")

    };

    const pageTitle = document.getElementById("pageTitle");

    const clearButton = document.getElementById("clearButton");

    const titles = {

        profile: "My Profile",

        chat: "Student Assistant",

        interview: "Interview Preparation",

        mockInterview: "Mock Interview"

    };

    if (!sections[section]) {
        section = "chat";
    }


    // Hide all sections

    Object.values(sections).forEach(element => {

        element.hidden = true;

    });


    // Remove active navigation styles

    Object.values(navigation).forEach(element => {

        element.classList.remove("active");

    });


    // Show selected section

    sections[section].hidden = false;

    navigation[section].classList.add("active");


    // Update page title

    pageTitle.textContent = titles[section];


    // Clear Chat button visibility

    clearButton.style.display =
        section === "chat" ? "" : "none";


    // Scroll selected section to the top

    const selectedArea = sections[section].querySelector(".chat-area");

    if (selectedArea) {

        selectedArea.scrollTop = 0;

    }

}


// ==========================================
// GENERATE INTERVIEW QUESTIONS
// ==========================================

async function generateInterviewQuestions() {

    const typeInput = document.getElementById("interviewType");

    const topicInput = document.getElementById("interviewTopic");

    const difficultyInput = document.getElementById("interviewDifficulty");

    const generateButton = document.getElementById("generateQuestionsBtn");

    const questionsContainer = document.getElementById("questionsContainer");

    const questionsList = document.getElementById("interviewQuestions");

    const answerContainer = document.getElementById("answerContainer");

    const feedbackContainer = document.getElementById("feedbackContainer");

    const interviewType = typeInput.value;

    const topic = topicInput.value.trim();

    const difficulty = difficultyInput.value;

    if (!topic) {

        alert("Please enter a topic or job role first.");

        topicInput.focus();

        return;

    }

    generateButton.disabled = true;

    generateButton.textContent = "✦ Generating Questions...";

    questionsContainer.hidden = true;

    answerContainer.hidden = true;

    feedbackContainer.hidden = true;

    questionsList.innerHTML = "";

    try {

        const response = await fetch("/generate-questions", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                interview_type: interviewType,

                topic: topic,

                difficulty: difficulty

            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error || "Unable to generate interview questions.");

        }

        const rawQuestions = data.questions;

        let questionItems = [];

        if (Array.isArray(rawQuestions)) {

            questionItems = rawQuestions;

        } else if (typeof rawQuestions === "string") {

            questionItems = rawQuestions
                .split(/\n/)
                .map(line => line.replace(/^\s*(?:[-*]|\d+[.)])\s*/, "").trim())
                .filter(Boolean);

        } else {

            throw new Error("Unexpected question format.");

        }

        if (questionItems.length === 0) {

            throw new Error("No questions were returned.");

        }

        questionItems.forEach((question, index) => {

            const questionText = typeof question === "string"
                ? question
                : (question.question || question.text || JSON.stringify(question));

            const card = document.createElement("button");

            card.type = "button";

            card.className = "question-card";

            card.style.width = "100%";

            card.style.textAlign = "left";

            card.style.cursor = "pointer";

            card.innerHTML =
                `<strong>Question ${index + 1}:</strong> ${escapeHTML(questionText)}`;

            card.addEventListener("click", () => {

                document.getElementById("selectedQuestion").value =
                    questionText;

                answerContainer.hidden = false;

                feedbackContainer.hidden = true;

                document.getElementById("candidateAnswer").focus();

                answerContainer.scrollIntoView({

                    behavior: "smooth",

                    block: "start"

                });

            });

            questionsList.appendChild(card);

        });

        questionsContainer.hidden = false;

        answerContainer.hidden = false;

        document.getElementById("selectedQuestion").value = "";

        document.getElementById("candidateAnswer").value = "";

        questionsContainer.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    } catch (error) {

        console.error("Question generation error:", error);

        alert(error.message);

    } finally {

        generateButton.disabled = false;

        generateButton.textContent = "✦ Generate Interview Questions";

    }

}


// ==========================================
// EVALUATE INTERVIEW ANSWER
// ==========================================

async function evaluateInterviewAnswer() {

    const questionInput = document.getElementById("selectedQuestion");

    const answerInput = document.getElementById("candidateAnswer");

    const typeInput = document.getElementById("interviewType");

    const evaluateButton = document.getElementById("evaluateAnswerBtn");

    const feedbackContainer = document.getElementById("feedbackContainer");

    const feedbackOutput = document.getElementById("evaluationFeedback");

    const question = questionInput.value.trim();

    const answer = answerInput.value.trim();

    const interviewType = typeInput.value;

    if (!question) {

        alert("Please select an interview question.");

        questionInput.focus();

        return;

    }

    if (!answer) {

        alert("Please write your answer first.");

        answerInput.focus();

        return;

    }

    evaluateButton.disabled = true;

    evaluateButton.textContent = "✦ Evaluating Your Answer...";

    feedbackContainer.hidden = true;

    feedbackOutput.innerHTML = "";

    try {

        const response = await fetch("/evaluate-answer", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                question: question,

                answer: answer,

                interview_type: interviewType

            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error || "Unable to evaluate your answer.");

        }

        if (!data.feedback) {

            throw new Error("No evaluation feedback was returned.");

        }

        feedbackOutput.innerHTML = renderMarkdown(data.feedback);

        if (typeof hljs !== "undefined") {

            feedbackOutput.querySelectorAll("pre code").forEach(block => {

                hljs.highlightElement(block);

            });

        }

        addCodeButtons(feedbackOutput);

        feedbackContainer.hidden = false;

        feedbackContainer.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    } catch (error) {

        console.error("Answer evaluation error:", error);

        alert(error.message);

    } finally {

        evaluateButton.disabled = false;

        evaluateButton.textContent = "✦ Evaluate My Answer";

    }

}


// ==========================================
// START MOCK INTERVIEW
// ==========================================

async function startMockInterview() {

    const typeInput = document.getElementById("mockInterviewType");

    const topicInput = document.getElementById("mockInterviewTopic");

    const difficultyInput = document.getElementById("mockInterviewDifficulty");

    const countInput = document.getElementById("mockQuestionCount");

    const startButton = document.getElementById("startMockInterviewBtn");

    const interviewType = typeInput.value;

    const topic = topicInput.value.trim();

    const difficulty = difficultyInput.value;

    const questionCount = Number(countInput.value);

    if (!topic) {

        alert("Please enter a topic or job role.");

        topicInput.focus();

        return;

    }

    startButton.disabled = true;

    startButton.textContent = "✦ Preparing Your Interview...";

    try {

        const response = await fetch("/start-mock-interview", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                interview_type: interviewType,

                topic: topic,

                difficulty: difficulty,

                question_count: questionCount

            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error || "Unable to start mock interview.");

        }

        if (!Array.isArray(data.questions) || data.questions.length === 0) {

            throw new Error("No interview questions were generated.");

        }

        mockQuestions = data.questions.map(item => {

            return typeof item === "string"
                ? item
                : (item.question || item.text || "");

        }).filter(Boolean);

        if (mockQuestions.length === 0) {

            throw new Error("The generated questions were empty.");

        }

        mockCurrentIndex = 0;

        mockScores = [];

        mockFeedbackHistory = [];

        mockInterviewType = interviewType;

        mockTotalQuestions = mockQuestions.length;

        document.getElementById("mockSetup").hidden = true;

        document.getElementById("mockSessionContainer").hidden = false;

        document.getElementById("mockReportContainer").hidden = true;

        displayMockQuestion();

    } catch (error) {

        console.error("Mock interview start error:", error);

        alert(error.message);

    } finally {

        startButton.disabled = false;

        startButton.textContent = "🎤 Start Mock Interview";

    }

}


// ==========================================
// DISPLAY MOCK QUESTION
// ==========================================

function displayMockQuestion() {

    const questionElement = document.getElementById("mockQuestion");

    const progressElement = document.getElementById("mockProgress");

    const statusElement = document.getElementById("mockInterviewStatus");

    const answerInput = document.getElementById("mockCandidateAnswer");

    const feedbackContainer = document.getElementById("mockFeedbackContainer");

    const nextButton = document.getElementById("nextMockQuestionBtn");

    const submitButton = document.getElementById("submitMockAnswerBtn");

    if (mockCurrentIndex >= mockTotalQuestions) {

        generateMockReport();

        return;

    }

    questionElement.textContent = mockQuestions[mockCurrentIndex];

    progressElement.textContent =
        `Question ${mockCurrentIndex + 1} of ${mockTotalQuestions}`;

    statusElement.textContent =
        `You are answering question ${mockCurrentIndex + 1}. Take your time and answer clearly.`;

    answerInput.value = "";

    feedbackContainer.hidden = true;

    nextButton.hidden = true;

    submitButton.hidden = false;

    submitButton.disabled = false;

    submitButton.textContent = "✦ Submit Answer";

    questionElement.scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

}


// ==========================================
// SUBMIT MOCK INTERVIEW ANSWER
// ==========================================

async function submitMockAnswer() {

    const answerInput = document.getElementById("mockCandidateAnswer");

    const submitButton = document.getElementById("submitMockAnswerBtn");

    const feedbackContainer = document.getElementById("mockFeedbackContainer");

    const feedbackOutput = document.getElementById("mockFeedback");

    const question = mockQuestions[mockCurrentIndex];

    const answer = answerInput.value.trim();

    if (!answer) {

        alert("Please write your answer before submitting.");

        answerInput.focus();

        return;

    }

    submitButton.disabled = true;

    submitButton.textContent = "✦ Evaluating Your Answer...";

    feedbackContainer.hidden = true;

    try {

        const response = await fetch("/evaluate-mock-answer", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                question: question,

                answer: answer,

                interview_type: mockInterviewType

            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(data.error || "Unable to evaluate your answer.");

        }

        const score = Math.max(0, Math.min(10, Number(data.score) || 0));

        const strengths = Array.isArray(data.strengths)
            ? data.strengths
            : [];

        const improvements = Array.isArray(data.improvements)
            ? data.improvements
            : [];

        const feedback = data.feedback || "No additional feedback was provided.";

        const improvedAnswer = data.improved_answer || "No sample answer was provided.";


        // Save evaluation

        mockScores.push(score);

        mockFeedbackHistory.push({

            question: question,

            score: score,

            strengths: strengths,

            improvements: improvements,

            feedback: feedback,

            improvedAnswer: improvedAnswer

        });


        // Display evaluation

        feedbackOutput.innerHTML = `

            <div class="mock-score-card">

                <h3>⭐ Your Score</h3>

                <div class="mock-score-value">
                    ${score.toFixed(1)} / 10
                </div>

            </div>


            <div class="mock-feedback-section">

                <h3>✅ Strengths</h3>

                <ul>

                    ${strengths.length
                        ? strengths.map(item => `<li>${escapeHTML(String(item))}</li>`).join("")
                        : "<li>Keep practising to identify your strengths.</li>"}

                </ul>

            </div>


            <div class="mock-feedback-section">

                <h3>📌 Areas to Improve</h3>

                <ul>

                    ${improvements.length
                        ? improvements.map(item => `<li>${escapeHTML(String(item))}</li>`).join("")
                        : "<li>Continue refining your answer.</li>"}

                </ul>

            </div>


            <div class="mock-feedback-section">

                <h3>💡 AI Feedback</h3>

                <div>${renderMarkdown(feedback)}</div>

            </div>


            <div class="mock-feedback-section">

                <h3>✨ Suggested Improved Answer</h3>

                <div>${renderMarkdown(improvedAnswer)}</div>

            </div>

        `;


        feedbackContainer.hidden = false;

        submitButton.hidden = true;

        const nextButton = document.getElementById("nextMockQuestionBtn");

        nextButton.hidden = false;

        nextButton.textContent =
            mockCurrentIndex === mockTotalQuestions - 1
                ? "View Final Report →"
                : "Next Question →";


        feedbackContainer.scrollIntoView({

            behavior: "smooth",

            block: "start"

        });

    } catch (error) {

        console.error("Mock answer evaluation error:", error);

        alert(error.message);

        submitButton.disabled = false;

        submitButton.textContent = "✦ Submit Answer";

    }

}


// ==========================================
// NEXT MOCK QUESTION
// ==========================================

function nextMockQuestion() {

    mockCurrentIndex++;

    if (mockCurrentIndex >= mockTotalQuestions) {

        generateMockReport();

        return;

    }

    displayMockQuestion();

}


// ==========================================
// GENERATE FINAL MOCK REPORT
// ==========================================

function generateMockReport() {

    const sessionContainer = document.getElementById("mockSessionContainer");

    const reportContainer = document.getElementById("mockReportContainer");

    const reportOutput = document.getElementById("mockFinalReport");

    sessionContainer.hidden = true;

    reportContainer.hidden = false;

    const totalScore = mockScores.reduce((sum, score) => sum + score, 0);

    const averageScore = mockScores.length
        ? totalScore / mockScores.length
        : 0;

    let performance = "";

    if (averageScore >= 9) {

        performance = "Excellent! You are performing at a very high level.";

    } else if (averageScore >= 7) {

        performance = "Great job! You have a strong foundation. Keep practising.";

    } else if (averageScore >= 5) {

        performance = "Good effort! Focus on improving the areas identified below.";

    } else {

        performance = "Keep practising! Every interview is an opportunity to improve.";

    }

    const allStrengths = mockFeedbackHistory.flatMap(item => item.strengths);

    const allImprovements = mockFeedbackHistory.flatMap(item => item.improvements);

    const uniqueStrengths = [...new Set(allStrengths)].slice(0, 6);

    const uniqueImprovements = [...new Set(allImprovements)].slice(0, 6);

    const questionResults = mockFeedbackHistory.map((item, index) => `

        <div class="mock-report-question">

            <h4>Question ${index + 1}</h4>

            <p>${escapeHTML(item.question)}</p>

            <strong>Score: ${item.score.toFixed(1)} / 10</strong>

        </div>

    `).join("");


    reportOutput.innerHTML = `

        <div class="mock-report-summary">

            <h2>🎉 Mock Interview Completed!</h2>

            <div class="mock-final-score">
                ${averageScore.toFixed(1)} / 10
            </div>

            <p>Average Performance Score</p>

            <p>${escapeHTML(performance)}</p>

        </div>


        <div class="mock-report-stats">

            <div class="mock-report-stat">

                <h3>${mockFeedbackHistory.length}</h3>

                <p>Questions Answered</p>

            </div>

            <div class="mock-report-stat">

                <h3>${mockTotalQuestions}</h3>

                <p>Total Questions</p>

            </div>

            <div class="mock-report-stat">

                <h3>${averageScore.toFixed(1)}/10</h3>

                <p>Average Score</p>

            </div>

        </div>


        <div class="mock-feedback-section">

            <h3>✅ Your Overall Strengths</h3>

            <ul>

                ${uniqueStrengths.length
                    ? uniqueStrengths.map(item => `<li>${escapeHTML(String(item))}</li>`).join("")
                    : "<li>Continue practising to develop your strengths.</li>"}

            </ul>

        </div>


        <div class="mock-feedback-section">

            <h3>📌 Areas to Focus On</h3>

            <ul>

                ${uniqueImprovements.length
                    ? uniqueImprovements.map(item => `<li>${escapeHTML(String(item))}</li>`).join("")
                    : "<li>Continue refining your interview skills.</li>"}

            </ul>

        </div>


        <div class="mock-feedback-section">

            <h3>📊 Question-wise Performance</h3>

            ${questionResults}

        </div>

    `;

    reportContainer.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}


// ==========================================
// RESTART MOCK INTERVIEW
// ==========================================

function restartMockInterview() {

    mockQuestions = [];

    mockCurrentIndex = 0;

    mockScores = [];

    mockFeedbackHistory = [];

    mockInterviewType = "";

    mockTotalQuestions = 0;

    document.getElementById("mockSetup").hidden = false;

    document.getElementById("mockSessionContainer").hidden = true;

    document.getElementById("mockReportContainer").hidden = true;

    document.getElementById("mockCandidateAnswer").value = "";

    document.getElementById("mockFeedback").innerHTML = "";

    document.getElementById("mockInterviewTopic").focus();

}