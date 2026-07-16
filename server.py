import os
import random
import secrets
from typing import List, Optional, Dict, Any
from fastapi import FastAPI, HTTPException, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse, HTMLResponse
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure APIs if keys exist
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

try:
    if GEMINI_API_KEY:
        import google.generativeai as genai
        genai.configure(api_key=GEMINI_API_KEY)
except Exception as e:
    print(f"Error configuring Google Generative AI: {e}")
    GEMINI_API_KEY = None

try:
    if OPENAI_API_KEY:
        from openai import OpenAI
        openai_client = OpenAI(api_key=OPENAI_API_KEY)
except Exception as e:
    print(f"Error configuring OpenAI: {e}")
    OPENAI_API_KEY = None

app = FastAPI(title="Smart Campus AI API")

# Enable CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock Databases
students_db = [
    {"id": 1, "name": "Aria Chen", "email": "aria.chen@univ.edu", "roll_no": "CS2023-042", "department": "Computer Science", "year": "3rd Year", "gpa": 3.92, "attendance": 94, "status": "Active"},
    {"id": 2, "name": "Marcus Vance", "email": "marcus.vance@univ.edu", "roll_no": "EE2022-115", "department": "Electrical Engineering", "year": "4th Year", "gpa": 3.45, "attendance": 88, "status": "Active"},
    {"id": 3, "name": "Elena Rostova", "email": "elena.r@univ.edu", "roll_no": "ME2024-008", "department": "Mechanical Engineering", "year": "2nd Year", "gpa": 3.78, "attendance": 97, "status": "Active"},
    {"id": 4, "name": "Devin Joshi", "email": "devin.joshi@univ.edu", "roll_no": "CS2023-013", "department": "Computer Science", "year": "3rd Year", "gpa": 2.85, "attendance": 74, "status": "Academic Probation"},
    {"id": 5, "name": "Sarah Jenkins", "email": "sarah.j@univ.edu", "roll_no": "BIO2025-055", "department": "Biotechnology", "year": "1st Year", "gpa": 3.60, "attendance": 91, "status": "Active"},
    {"id": 6, "name": "Tariq Mahmood", "email": "tariq.m@univ.edu", "roll_no": "CS2022-099", "department": "Computer Science", "year": "4th Year", "gpa": 3.85, "attendance": 95, "status": "Active"},
    {"id": 7, "name": "Chloe Dupont", "email": "chloe.dupont@univ.edu", "roll_no": "ARCH2021-002", "department": "Architecture", "year": "5th Year", "gpa": 3.70, "attendance": 89, "status": "Active"},
    {"id": 8, "name": "Liam Gallagher", "email": "liam.g@univ.edu", "roll_no": "BA2024-120", "department": "Business Administration", "year": "2nd Year", "gpa": 3.12, "attendance": 82, "status": "Active"}
]

faculty_db = [
    {"id": 1, "name": "Dr. Alan Turing", "email": "a.turing@univ.edu", "designation": "Professor & Head", "department": "Computer Science", "office_hours": "Mon/Wed 2:00 PM - 4:00 PM", "courses": ["Introduction to Algorithms", "Artificial Intelligence"]},
    {"id": 2, "name": "Dr. Marie Curie", "email": "m.curie@univ.edu", "designation": "Associate Professor", "department": "Biotechnology", "office_hours": "Tue/Thu 10:00 AM - 12:00 PM", "courses": ["Molecular Biology", "Biochemistry Lab"]},
    {"id": 3, "name": "Prof. Richard Feynman", "email": "r.feynman@univ.edu", "designation": "Professor", "department": "Physics", "office_hours": "Friday 1:00 PM - 3:00 PM", "courses": ["Quantum Mechanics", "Electromagnetism"]},
    {"id": 4, "name": "Dr. Grace Hopper", "email": "g.hopper@univ.edu", "designation": "Assistant Professor", "department": "Computer Science", "office_hours": "Tue/Thu 2:00 PM - 3:30 PM", "courses": ["Compiler Design", "Operating Systems"]},
    {"id": 5, "name": "Dr. Ada Lovelace", "email": "a.lovelace@univ.edu", "designation": "Professor", "department": "Mathematics", "office_hours": "Mon/Wed 10:00 AM - 11:30 AM", "courses": ["Linear Algebra", "Discrete Mathematics"]}
]

attendance_db = [
    {"id": 1, "course": "Introduction to Algorithms", "code": "CS-301", "instructor": "Dr. Alan Turing", "present_pct": 92, "history": [
        {"date": "2026-07-10", "present": 45, "total": 48},
        {"date": "2026-07-12", "present": 42, "total": 48},
        {"date": "2026-07-14", "present": 46, "total": 48}
    ]},
    {"id": 2, "course": "Molecular Biology", "code": "BIO-202", "instructor": "Dr. Marie Curie", "present_pct": 89, "history": [
        {"date": "2026-07-09", "present": 28, "total": 32},
        {"date": "2026-07-11", "present": 30, "total": 32},
        {"date": "2026-07-13", "present": 27, "total": 32}
    ]},
    {"id": 3, "course": "Quantum Mechanics", "code": "PHY-401", "instructor": "Prof. Richard Feynman", "present_pct": 95, "history": [
        {"date": "2026-07-08", "present": 24, "total": 25},
        {"date": "2026-07-10", "present": 23, "total": 25},
        {"date": "2026-07-15", "present": 25, "total": 25}
    ]},
    {"id": 4, "course": "Compiler Design", "code": "CS-352", "instructor": "Dr. Grace Hopper", "present_pct": 85, "history": [
        {"date": "2026-07-10", "present": 32, "total": 40},
        {"date": "2026-07-12", "present": 35, "total": 40},
        {"date": "2026-07-14", "present": 34, "total": 40}
    ]},
    {"id": 5, "course": "Linear Algebra", "code": "MA-201", "instructor": "Dr. Ada Lovelace", "present_pct": 91, "history": [
        {"date": "2026-07-09", "present": 55, "total": 60},
        {"date": "2026-07-11", "present": 52, "total": 60},
        {"date": "2026-07-13", "present": 56, "total": 60}
    ]}
]

announcements_db = [
    {
        "id": 1, 
        "title": "Annual Tech Symposium 'Ignite 2026' Registrations Open", 
        "content": "The annual technology symposium Ignite 2026 is scheduled for August 15-17. Projects and prototypes are invited for submission in Artificial Intelligence, Blockchain, and Robotics tracks. Register on the student portal before July 30.", 
        "date": "2026-07-14", 
        "category": "Event", 
        "author": "Department of Computer Science"
    },
    {
        "id": 2, 
        "title": "URGENT: Library Air Conditioning Maintenance Shutdown", 
        "content": "Please note that the central library's air conditioning system will undergo scheduled maintenance on Saturday, July 18, from 8:00 AM to 6:00 PM. The reading rooms will remain closed, but book checkout counters will stay open.", 
        "date": "2026-07-13", 
        "category": "Urgent", 
        "author": "Estate & Facility Management"
    },
    {
        "id": 3, 
        "title": "Fall Semester Scholarship Applications Now Open", 
        "content": "Applications for merit-cum-means and student assistance scholarships for the upcoming Fall Semester are now being accepted. Submit your financial documentations, transcripts, and application form to the Student Welfare Office by August 5.", 
        "date": "2026-07-12", 
        "category": "Academic", 
        "author": "Office of Academic Affairs"
    },
    {
        "id": 4, 
        "title": "New Elective Course: Introduction to Neural Networks", 
        "content": "A new elective course, CS-482: Introduction to Neural Networks, is being offered this semester by Dr. Alan Turing. The class will run Mon/Wed at 4:30 PM. Prerequisites: Linear Algebra (MA-201) and Programming 101. Enrollment limit is 40.", 
        "date": "2026-07-10", 
        "category": "Academic", 
        "author": "Registrar Office"
    },
    {
        "id": 5, 
        "title": "Hostel Mess Menu Changes and Feedback", 
        "content": "Based on student feedback, the weekly menu at the central dining hall has been updated with healthier breakfast options and a seasonal dessert selection. Please submit further suggestions through the digital campus feedback form.", 
        "date": "2026-07-08", 
        "category": "General", 
        "author": "Student Mess Committee"
    }
]

# Mock Users Database
users_db = {
    "admin@univ.edu": {"email": "admin@univ.edu", "password": "password123", "name": "Admin User", "role": "admin"},
    "faculty@univ.edu": {"email": "faculty@univ.edu", "password": "password123", "name": "Dr. Alan Turing", "role": "faculty"},
    "student@univ.edu": {"email": "student@univ.edu", "password": "password123", "name": "Aria Chen", "role": "student"}
}

# Session tokens mapping: token -> user_info
active_sessions = {}

# API Schemas
class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    system_prompt: Optional[str] = None

# Mock Chat Fallback Logic
def generate_mock_chat_response(messages: List[Message]) -> str:
    user_msg = messages[-1].content.lower()
    
    # Simple rule-based intelligent responses based on Campus Data
    if "student" in user_msg or "gpa" in user_msg or "roll" in user_msg:
        student_list = "\n".join([f"- **{s['name']}** ({s['roll_no']}): {s['department']} | GPA: {s['gpa']} | Attendance: {s['attendance']}%" for s in students_db[:4]])
        return f"Sure! I can help you find student information. Here are a few active students in the system:\n{student_list}\n\nYou can ask about specific student details, grades, or status."
        
    elif "faculty" in user_msg or "professor" in user_msg or "instructor" in user_msg:
        faculty_list = "\n".join([f"- **{f['name']}** ({f['designation']}): {f['department']} | Office Hours: {f['office_hours']}" for f in faculty_db[:3]])
        return f"Here are some of the faculty members in our system:\n{faculty_list}\n\nLet me know if you would like their contact details or teaching schedules!"
        
    elif "attendance" in user_msg or "class" in user_msg or "present" in user_msg:
        attendance_list = "\n".join([f"- **{a['course']}** ({a['code']}): {a['present_pct']}% average attendance" for a in attendance_db])
        return f"Here is the attendance summary for current active courses:\n{attendance_list}\n\nStudents with attendance below 75% (like Devin Joshi) are flagged on the student details page."
        
    elif "announcement" in user_msg or "event" in user_msg or "news" in user_msg:
        ann_list = "\n".join([f"- **[{ann['category']}] {ann['title']}** ({ann['date']}): {ann['content'][:100]}..." for ann in announcements_db[:3]])
        return f"Here are the latest campus announcements:\n{ann_list}\n\nYou can view full details in the Announcements section."
        
    elif "help" in user_msg or "what can you do" in user_msg:
        return "I am the Smart Campus AI Assistant. I can help you manage campus records, view analytics, check attendance statuses, and fetch information about students, faculty, or announcements.\n\nTry asking me:\n- 'Show me student records'\n- 'List the computer science faculty'\n- 'Are there any urgent announcements?'\n- 'What is the attendance for Quantum Mechanics?'"
        
    else:
        return "Hello! I am the Smart Campus AI Assistant. I have access to student databases, faculty listings, attendance reports, and campus announcements. How can I assist you with campus management today?"

# API Schemas
class LoginRequest(BaseModel):
    email: str
    password: str

# Helper to verify auth token
def get_current_user(request: Request):
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = auth_header.split(" ")[1]
    if token not in active_sessions:
        raise HTTPException(status_code=401, detail="Session expired or invalid")
    return active_sessions[token]

# Auth Endpoints
@app.post("/api/auth/login")
def auth_login(payload: LoginRequest):
    email = payload.email.lower().strip()
    user = users_db.get(email)
    if not user or user["password"] != payload.password:
        raise HTTPException(status_code=400, detail="Invalid email or password")
    
    token = secrets.token_hex(16)
    user_info = {k: v for k, v in user.items() if k != "password"}
    active_sessions[token] = user_info
    return {"token": token, "user": user_info}

@app.post("/api/auth/logout")
def auth_logout(request: Request):
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header.split(" ")[1]
        if token in active_sessions:
            del active_sessions[token]
    return {"detail": "Successfully logged out"}

@app.get("/api/auth/me")
def auth_me(current_user: dict = Depends(get_current_user)):
    return current_user

# Protected API Endpoints
@app.get("/api/students")
def get_students(current_user: dict = Depends(get_current_user)):
    return students_db

@app.get("/api/faculty")
def get_faculty(current_user: dict = Depends(get_current_user)):
    return faculty_db

@app.get("/api/attendance")
def get_attendance(current_user: dict = Depends(get_current_user)):
    return attendance_db

@app.get("/api/announcements")
def get_announcements(current_user: dict = Depends(get_current_user)):
    return announcements_db

@app.post("/api/chat")
def chat(payload: ChatRequest, current_user: dict = Depends(get_current_user)):
    messages = payload.messages
    system_prompt = payload.system_prompt or "You are a helpful Smart Campus AI administrative assistant. You have access to university databases containing student details, faculty profiles, attendance registries, and announcement boards. Provide concise, professional, and clear answers."
    
    # 1. Try Gemini
    if GEMINI_API_KEY:
        try:
            # Map messages to GenAI content format
            contents = []
            for msg in messages:
                role = "user" if msg.role == "user" else "model"
                contents.append({"role": role, "parts": [msg.content]})
            
            # Configure generative model
            model = genai.GenerativeModel(
                model_name="gemini-1.5-flash",
                system_instruction=system_prompt
            )
            response = model.generate_content(contents)
            return {"role": "assistant", "content": response.text}
        except Exception as e:
            print(f"Gemini API error: {e}")
            # Fall back if API call fails
            
    # 2. Try OpenAI
    if OPENAI_API_KEY:
        try:
            api_messages = [{"role": "system", "content": system_prompt}]
            for msg in messages:
                role = "user" if msg.role == "user" else "assistant"
                api_messages.append({"role": role, "content": msg.content})
                
            response = openai_client.chat.completions.create(
                model="gpt-4o-mini",
                messages=api_messages
            )
            return {"role": "assistant", "content": response.choices[0].message.content}
        except Exception as e:
            print(f"OpenAI API error: {e}")
            # Fall back if API call fails

    # 3. Fallback mock engine
    mock_reply = generate_mock_chat_response(messages)
    return {"role": "assistant", "content": mock_reply}

# Serve SPA Static files from the React frontend 'dist' directory
# Place at the end so it doesn't intercept API calls
dist_path = os.path.join(os.path.dirname(__file__), "dist")

@app.middleware("http")
async def spa_middleware(request: Request, call_next):
    # If path starts with /api or /docs or /openapi.json, let FastAPI routing handle it
    if request.url.path.startswith("/api") or request.url.path.startswith("/docs") or request.url.path.startswith("/openapi.json"):
        return await call_next(request)
    
    # Check if a static file exists
    filepath = request.url.path.lstrip("/")
    fullpath = os.path.join(dist_path, filepath)
    
    # If the file exists and is a file, serve it directly
    if filepath and os.path.exists(fullpath) and os.path.isfile(fullpath):
        return FileResponse(fullpath)
    
    # Otherwise, fall back to serving index.html for client-side routing
    index_file = os.path.join(dist_path, "index.html")
    if os.path.exists(index_file):
        return FileResponse(index_file)
    else:
        # Fallback when Vite app is not built yet
        return HTMLResponse(
            content="<h1>Smart Campus AI API Running</h1><p>Frontend not compiled. Run <code>npm run build</code> to serve the UI.</p>",
            status_code=200
        )

if __name__ == "__main__":
    import uvicorn
    # Render binds to PORT env variable
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("server:app", host="0.0.0.0", port=port, reload=True)
