from flask import Flask, render_template, request, jsonify
from google import genai
from google.genai import types
from dotenv import load_dotenv
import os
import time
import json
import re

# ==========================================
# LOAD ENVIRONMENT VARIABLES
# ==========================================

load_dotenv()

app = Flask(__name__)

# ==========================================
# INITIALIZE GEMINI CLIENT
# ==========================================

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from .env file")

client = genai.Client(api_key=api_key)

MODEL_NAME = "gemini-3.5-flash-lite"


# ==========================================
# PrepMate SYSTEM INSTRUCTIONS
# ==========================================

SYSTEM_PROMPT = """
You are PrepMate, an intelligent AI-powered interview preparation partner.

Your purpose is to help students and job seekers prepare for technical
and HR interviews.

Your capabilities include:

1. Technical interview preparation.
2. HR interview preparation.
3. Programming and coding questions.
4. Computer Science fundamentals.
5. Behavioural and situational questions.
6. AI-powered mock interviews.
7. Evaluating interview answers.
8. Providing constructive feedback.
9. Resume-based interview preparation.
10. Career guidance.

Instructions:

- Explain concepts in simple language.
- Provide practical interview examples.
- Be friendly, supportive and professional.
- Adapt questions to the selected difficulty level.
- Evaluate answers fairly and constructively.
- Explain how an answer can be improved.
- Use Markdown formatting when appropriate.
- Format programming code using Markdown code blocks.
- Never claim to have analysed an uploaded document unless its content is available.
"""


# ==========================================
# CONVERSATION HISTORY
# ==========================================

conversation_history = {}


# ==========================================
# GEMINI RESPONSE FUNCTION
# ==========================================

def generate_ai_response(prompt):

    import time

    try:
        start_time = time.perf_counter()

        print("\nSending request to Gemini...")

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_PROMPT,
                temperature=0.7,
                max_output_tokens=1024
            )
        )

        end_time = time.perf_counter()
        response_time = round(end_time - start_time, 2)

        print(f"Gemini response received in {response_time} seconds.")

        if not response or not response.text:
            raise ValueError("Gemini returned an empty response.")

        return response.text

    except Exception as e:
        print("Gemini API Error:", e)
        raise

# ==========================================
# JSON RESPONSE HELPER
# ==========================================

def extract_json(text):

    cleaned = text.strip()

    cleaned = re.sub(
        r"^```(?:json)?\s*",
        "",
        cleaned,
        flags=re.IGNORECASE
    )

    cleaned = re.sub(
        r"\s*```$",
        "",
        cleaned
    )

    return json.loads(cleaned)


# ==========================================
# HOME PAGE
# ==========================================

@app.route("/")
def home():

    return render_template("index.html")


# ==========================================
# CHAT ROUTE
# ==========================================

@app.route("/chat", methods=["POST"])
def chat():

    try:
        data = request.get_json()

        user_message = data.get("message", "").strip()
        session_id = data.get("session_id", "default")

        if not user_message:
            return jsonify({
                "error": "Please enter a message."
            }), 400

        if session_id not in conversation_history:
            conversation_history[session_id] = []

        # Save user message
        conversation_history[session_id].append({
            "role": "user",
            "parts": [user_message]
        })

        # Handle simple greetings instantly
        greetings = [
            "hi",
            "hello",
            "hey",
            "hii",
            "hiii",
            "good morning",
            "good afternoon",
            "good evening"
        ]

        if user_message.lower().strip("!.,? ") in greetings:

            response = (
                "Hey! 👋 Welcome to PrepMate!\n\n"
                "I'm your AI-powered interview preparation partner. "
                "I can help you practice technical interviews, "
                "prepare HR answers, and improve your interview skills.\n\n"
                "What would you like to prepare for today?"
            )

            conversation_history[session_id].append({
                "role": "model",
                "parts": [response]
            })

            return jsonify({
                "reply": response
            })

        # Convert conversation history
        history = []

        for message in conversation_history[session_id]:

            history.append(
                types.Content(
                    role=message["role"],
                    parts=[
                        types.Part.from_text(
                            text=message["parts"][0]
                        )
                    ]
                )
            )

        # Generate AI response for normal queries
        response = generate_ai_response(history)

        conversation_history[session_id].append({
            "role": "model",
            "parts": [response]
        })

        return jsonify({
            "reply": response
        })

    except Exception as e:

        print("Chat Error:", e)

        error_message = str(e)

        if "503" in error_message or "UNAVAILABLE" in error_message:

            return jsonify({
                "error": (
                    "PrepMate is temporarily experiencing high demand. "
                    "Please try again in a few moments."
                )
            }), 503

        return jsonify({
            "error": "Unable to generate a response. Please try again."
        }), 500
# ==========================================
# GENERATE INTERVIEW QUESTIONS
# ==========================================

@app.route("/generate-questions", methods=["POST"])
def generate_questions():

    try:

        data = request.get_json()

        interview_type = data.get("interview_type", "").strip()

        topic = data.get("topic", "").strip()

        difficulty = data.get("difficulty", "").strip()

        valid_types = ["Technical", "HR"]

        valid_difficulties = [
            "Beginner",
            "Intermediate",
            "Advanced"
        ]

        if interview_type not in valid_types:

            return jsonify({
                "error": "Please select a valid interview type."
            }), 400

        if not topic:

            return jsonify({
                "error": "Please enter a topic or job role."
            }), 400

        if difficulty not in valid_difficulties:

            return jsonify({
                "error": "Please select a valid difficulty level."
            }), 400

        prompt = f"""
You are an expert interview question generator.

Generate exactly 5 interview questions.

Interview Type: {interview_type}
Topic: {topic}
Difficulty: {difficulty}

Return ONLY valid JSON in this format:

{{
    "questions": [
        "Question 1?",
        "Question 2?",
        "Question 3?",
        "Question 4?",
        "Question 5?"
    ]
}}

Do not include greetings, explanations, answers or Markdown.
"""

        ai_reply = generate_ai_response(prompt)

        parsed_response = extract_json(ai_reply)

        questions = parsed_response.get("questions", [])

        if not isinstance(questions, list) or len(questions) != 5:

            raise ValueError("Invalid question count.")

        if not all(
            isinstance(q, str) and q.strip()
            for q in questions
        ):

            raise ValueError("Invalid questions returned.")

        return jsonify({

            "questions": [q.strip() for q in questions]

        })

    except Exception as e:

        print("Question Generation Error:", e)

        error_message = str(e)

        if "503" in error_message or "UNAVAILABLE" in error_message:

            return jsonify({

                "error": "PrepMate is temporarily busy. Please try again."

            }), 503

        return jsonify({

            "error": "Unable to generate interview questions. Please try again."

        }), 500


# ==========================================
# EVALUATE INTERVIEW ANSWER
# ==========================================

@app.route("/evaluate-answer", methods=["POST"])
def evaluate_answer():

    try:

        data = request.get_json()

        question = data.get("question", "").strip()

        answer = data.get("answer", "").strip()

        interview_type = data.get("interview_type", "").strip()

        if not question or not answer:

            return jsonify({

                "error": "Question and answer are required."

            }), 400

        prompt = f"""
Act as a professional interview evaluator.

Interview Type: {interview_type}

Interview Question:
{question}

Candidate's Answer:
{answer}

Evaluate the candidate's answer.

Include:

1. Score out of 10.
2. What was good about the answer.
3. What was missing or incorrect.
4. How the answer can be improved.
5. A sample improved answer.

Be constructive, realistic and supportive.
"""

        ai_reply = generate_ai_response(prompt)

        return jsonify({

            "feedback": ai_reply

        })

    except Exception as e:

        print("Answer Evaluation Error:", e)

        error_message = str(e)

        if "503" in error_message or "UNAVAILABLE" in error_message:

            return jsonify({

                "error": "PrepMate is temporarily busy. Please try again."

            }), 503

        return jsonify({

            "error": "Unable to evaluate your answer."

        }), 500


# ==========================================
# START MOCK INTERVIEW
# ==========================================

@app.route("/start-mock-interview", methods=["POST"])
def start_mock_interview():

    try:

        data = request.get_json()

        interview_type = data.get("interview_type", "").strip()

        topic = data.get("topic", "").strip()

        difficulty = data.get("difficulty", "").strip()

        question_count = data.get("question_count", 5)

        valid_types = ["Technical", "HR"]

        valid_difficulties = [
            "Beginner",
            "Intermediate",
            "Advanced"
        ]

        if interview_type not in valid_types:

            return jsonify({
                "error": "Invalid interview type."
            }), 400

        if not topic:

            return jsonify({
                "error": "Please enter a job role or topic."
            }), 400

        if difficulty not in valid_difficulties:

            return jsonify({
                "error": "Invalid difficulty level."
            }), 400

        try:

            question_count = int(question_count)

        except (ValueError, TypeError):

            return jsonify({
                "error": "Invalid question count."
            }), 400

        if question_count not in [5, 7, 10]:

            return jsonify({
                "error": "Choose 5, 7 or 10 questions."
            }), 400

        prompt = f"""
Act as a professional human interview panelist.

Prepare a realistic mock interview.

Interview Type: {interview_type}
Job Role or Topic: {topic}
Difficulty Level: {difficulty}
Number of Questions: {question_count}

Requirements:

1. Generate exactly {question_count} interview questions.
2. Questions must match the interview type.
3. Questions must match the difficulty.
4. Ask realistic questions commonly used in actual interviews.
5. Avoid duplicate questions.
6. Arrange questions in a natural interview sequence.
7. Do not provide answers.
8. Do not include greetings or explanations.

Return ONLY valid JSON in this format:

{{
    "questions": [
        "First question?",
        "Second question?"
    ]
}}

The questions array must contain exactly {question_count} strings.
"""

        ai_reply = generate_ai_response(prompt)

        parsed_response = extract_json(ai_reply)

        questions = parsed_response.get("questions", [])

        if not isinstance(questions, list):

            raise ValueError("Invalid questions format.")

        if len(questions) != question_count:

            raise ValueError("Incorrect number of questions.")

        if not all(
            isinstance(q, str) and q.strip()
            for q in questions
        ):

            raise ValueError("Invalid question content.")

        return jsonify({

            "questions": [q.strip() for q in questions],

            "total_questions": question_count,

            "message": "Mock interview started successfully."

        })

    except Exception as e:

        print("Mock Interview Start Error:", e)

        error_message = str(e)

        if "503" in error_message or "UNAVAILABLE" in error_message:

            return jsonify({

                "error": "PrepMate is temporarily busy. Please try again."

            }), 503

        return jsonify({

            "error": "Unable to start the mock interview. Please try again."

        }), 500


# ==========================================
# EVALUATE MOCK INTERVIEW ANSWER
# ==========================================

@app.route("/evaluate-mock-answer", methods=["POST"])
def evaluate_mock_answer():

    try:

        data = request.get_json()

        question = data.get("question", "").strip()

        answer = data.get("answer", "").strip()

        interview_type = data.get("interview_type", "").strip()

        if not question or not answer:

            return jsonify({

                "error": "Question and answer are required."

            }), 400

        prompt = f"""
Act as a professional interview panelist evaluating a candidate.

Interview Type: {interview_type}

Interview Question:
{question}

Candidate's Answer:
{answer}

Evaluate the answer fairly.

Consider:

1. Relevance to the question.
2. Technical or conceptual accuracy.
3. Clarity and communication.
4. Completeness.
5. Practical understanding.

Return ONLY valid JSON in this format:

{{
    "score": 7,
    "strengths": [
        "First strength",
        "Second strength"
    ],
    "improvements": [
        "First improvement",
        "Second improvement"
    ],
    "feedback": "Detailed constructive feedback.",
    "improved_answer": "A sample improved answer."
}}

The score must be a number between 0 and 10.

Be encouraging, realistic and constructive.
"""

        ai_reply = generate_ai_response(prompt)

        result = extract_json(ai_reply)

        score = result.get("score")

        if isinstance(score, bool) or not isinstance(score, (int, float)):

            raise ValueError("Invalid evaluation score.")

        score = max(0, min(10, float(score)))

        return jsonify({

            "score": score,

            "strengths": result.get("strengths", []),

            "improvements": result.get("improvements", []),

            "feedback": result.get("feedback", ""),

            "improved_answer": result.get("improved_answer", "")

        })

    except Exception as e:

        print("Mock Answer Evaluation Error:", e)

        error_message = str(e)

        if "503" in error_message or "UNAVAILABLE" in error_message:

            return jsonify({

                "error": "PrepMate is temporarily busy. Please try again."

            }), 503

        return jsonify({

            "error": "Unable to evaluate your answer. Please try again."

        }), 500


# ==========================================
# CLEAR CHAT ROUTE
# ==========================================

@app.route("/clear", methods=["POST"])
def clear_chat():

    data = request.get_json()

    session_id = data.get("session_id", "default")

    conversation_history[session_id] = []

    return jsonify({

        "message": "Chat cleared successfully."

    })


# ==========================================
# RUN APPLICATION
# ==========================================

if __name__ == "__main__":

    app.run(debug=True)