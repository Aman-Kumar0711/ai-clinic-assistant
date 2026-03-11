# AI Clinic Assistant

A production-quality demo showing how a small clinic can automate customer interactions with an **AI chatbot** and **appointment booking**.

- **Frontend:** React (Vite) + TailwindCSS  
- **Backend:** Node.js + Express  
- **AI:** Google Gemini API for chatbot  
- **Storage:** JSON file (demo); replace with SQLite/PostgreSQL for production  

## Features

- **Website chatbot** (bottom-right widget): answers hours, services, location, appointment process; uses Gemini for natural replies.
- **Smart actions:** If the user says they want to book, the bot responds with available time slots and a link to the booking form.
- **Appointment booking:** Form with patient name, email, phone, preferred date/time, reason. Stored in `server/data/appointments.json`.
- **Confirmation:** After booking, a confirmation message is shown; confirmation email is simulated.
- **Admin dashboard:** List of appointments with patient details and date/time at `/admin`.
- **Pages:** Home, Services, Contact, Admin. Medical-themed UI with chatbot bubble.

## Quick Start

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

Or manually:

```bash
npm install
cd server && npm install
cd ../client && npm install
```

### 2. Configure environment

Copy the example env file and add your Gemini API key:

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```
GEMINI_API_KEY=your-gemini-api-key-here
PORT=3001
```

Get an API key at [Google AI Studio](https://aistudio.google.com/apikey).

### 3. Run the app

From the project root:

```bash
npm run dev
```

This starts:

- **Backend:** http://localhost:3001  
- **Frontend:** http://localhost:5173  

Open http://localhost:5173 in your browser. Use the chat bubble to talk to the AI assistant or book an appointment. Admin: http://localhost:5173/admin.

### Run backend or frontend only

```bash
npm run server   # backend only (port 3001)
npm run client   # frontend only (port 5173, proxies /api to backend)
```

## Project Structure

```
AI_Clinic_Assistant/
├── client/                 # React Vite frontend
│   ├── src/
│   │   ├── components/     # Layout, Chatbot, AppointmentForm
│   │   ├── pages/          # Home, Services, Contact, Admin
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── server/                 # Express backend
│   ├── data/
│   │   ├── store.js        # JSON file storage for appointments
│   │   └── appointments.json  # created on first booking
│   ├── routes/
│   │   ├── chat.js         # POST /api/chat (Gemini)
│   │   ├── appointments.js # POST /api/appointments
│   │   ├── admin.js        # GET /api/admin/appointments
│   │   └── clinic.js       # GET /api/clinic/info
│   ├── index.js
│   └── package.json
├── package.json            # root scripts (install:all, dev)
└── README.md
```

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST   | `/api/chat` | Body: `{ messages: [{ role, content }] }`. Returns Gemini AI reply. |
| POST   | `/api/appointments` | Body: patientName, email, phone, preferredDate, preferredTime, reason. |
| GET    | `/api/admin/appointments` | List all appointments (for admin). |
| GET    | `/api/clinic/info` | Clinic name, hours, services, time slots. |

## Demo Data (Sunrise Family Clinic)

- **Name:** Sunrise Family Clinic  
- **Hours:** 9 AM – 6 PM, Monday–Friday  
- **Services:** General consultation, Child care, Vaccinations, Blood tests  
- **Location:** 123 Health Street, Suite 100 (demo)  

## Deploy on Vercel (share with anyone)

1. **Push the project to GitHub** (if you haven’t already).

2. **Import on Vercel**
   - Go to [vercel.com](https://vercel.com) → **Add New** → **Project**.
   - Import your repo and use the **root** of the repo (where `vercel.json` is).

3. **Environment variables**
   - In the Vercel project: **Settings** → **Environment Variables**.
   - Add:
     - **Name:** `GEMINI_API_KEY`  
     - **Value:** your Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).
   - Optional: `GEMINI_MODEL` (e.g. `gemini-2.5-flash`).

4. **Deploy**
   - Click **Deploy**. Vercel will run `install:all`, build the client, and deploy the API.
   - Your app will be at `https://your-project.vercel.app`.

**Note:** On Vercel, appointments are stored in `/tmp` (serverless); they may reset on cold starts. For a real product, use a database (e.g. Vercel Postgres) and protect the admin page.

## Other deployment

- Set `GEMINI_API_KEY` and `PORT` in the server environment.
- Build frontend: `npm run build` (output in `client/dist`).
- Serve `client/dist` with Express or any static host; run the Express server for `/api/*`.
- In production, replace JSON storage with a real database and add authentication for the admin dashboard.

## License

Demo / educational use.
