# Department Digital Marketing & Social Media Management System

A clean, modern, fully functional web application designed for university department digital marketing and social media campaign management. Helps faculty coordinators and student volunteers create, schedule, publish, and track event promotions while avoiding schedule conflicts and maintaining a professional online presence.

---

## 🌟 Key Features

1. **Authentication & Role-Based Privileges (JWT & bcrypt)**:
   - **Department Coordinator (Admin)**: Full administrative access with exclusive authority to override schedule conflicts.
   - **Student Volunteer**: Create drafts, schedule posts, and manage templates without override permissions.
   - Includes 1-Click Quick Login demo buttons.

2. **Mandatory Schedule Conflict Detection Engine**:
   - Automatically checks MongoDB for existing **Major Events** (*Workshop*, *Seminar*, *Placement Drive*, *Technical Event*, *Competition*) occurring on the same date/time window.
   - Generates an immediate warning dialog preventing accidental concurrent announcements.
   - Coordinators can override and schedule; Volunteers are guided to select an alternate time.

3. **Built-in HTML5 Canvas Poster Image Editor**:
   - Upload custom posters or pick background colors.
   - Preset canvas dimensions (Instagram Square 1:1, Story 9:16, LinkedIn Banner 16:9).
   - Add text overlays, headers, and subheadings with color control.
   - Export directly as Data URLs for social posts and templates.

4. **Interactive Content Calendar**:
   - Monthly calendar grid highlighting department events and scheduled social media campaigns.
   - Interactive date cell modal showing all scheduled activities for any selected day.

5. **Template Library**:
   - Save reusable campaign text, hashtags, and poster designs.
   - 1-Click **"Reuse Template"** button that pre-fills the Post Creator with template data.

6. **Engagement Analytics**:
   - Monitor performance metrics (Likes, Comments, Shares, Reach) for published social media campaigns.
   - Built-in metrics editor to update engagement figures without complex charts.

7. **Notification System**:
   - Real-time logging of new events, scheduled posts, conflict overrides, and upcoming post alerts.

---

## 🛠 Tech Stack

- **Frontend**: React (Vite), Modern Custom CSS (Variables, Glassmorphism, Responsive Grid), Axios, Lucide React Icons.
- **Backend**: Node.js, Express.js REST API.
- **Database**: MongoDB Atlas with Mongoose models (includes automatic `mongodb-memory-server` fallback for instant zero-config local testing).
- **Authentication**: JWT (JSON Web Tokens) & `bcryptjs` password encryption.

---

## 🔑 Test Accounts (Auto-Seeded)

The database includes two pre-configured accounts:

| Role | Email | Password | Privileges |
| :--- | :--- | :--- | :--- |
| **Department Coordinator (Admin)** | `coordinator@univ.edu` | `Admin@123` | Full access + Schedule Conflict Override |
| **Student Volunteer** | `volunteer@univ.edu` | `Volunteer@123` | Drafts, Scheduling, Templates |

---

## 🚀 Running the Project Locally

### 1. Install Dependencies

In the root directory, run:

```bash
# Install Server Dependencies
cd server
npm install

# Install Client Dependencies
cd ../client
npm install
```

### 2. Seed Initial Demo Data

```bash
cd server
npm run seed
```

### 3. Start the Backend Server

```bash
cd server
npm run dev
# Server runs on http://localhost:5000
```

*Note: If no `MONGODB_URI` is provided in `server/.env`, an in-memory MongoDB server will spin up automatically!*

### 4. Start the Frontend Client

In a new terminal window:

```bash
cd client
npm run dev
# Client runs on http://localhost:3000
```

---

## 🌐 Deployment Instructions

### Backend Deployment (Render)

1. Push your repository to **GitHub**.
2. Log into [Render](https://render.com/) and click **New +** -> **Web Service**.
3. Connect your GitHub repository and select the `server` directory as root:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
4. Add Environment Variables in Render:
   - `MONGODB_URI`: Your MongoDB Atlas Connection String
   - `JWT_SECRET`: A secure secret key
   - `NODE_ENV`: `production`
5. Click **Deploy Web Service**. Render will output your live API URL (e.g. `https://dept-marketing-api.onrender.com`).

### Frontend Deployment (Vercel)

1. Log into [Vercel](https://vercel.com/) and click **Add New Project**.
2. Select your GitHub repository.
3. Set the Framework Preset to **Vite**:
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Environment Variables:
   - `VITE_API_URL`: Your deployed backend URL from Render (e.g. `https://dept-marketing-api.onrender.com/api`).
5. Click **Deploy**.

---

## 📁 Directory Structure

```
Srinu/
├── README.md
├── package.json
├── server/
│   ├── index.js
│   ├── seed.js
│   ├── .env
│   ├── .env.example
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Event.js
│   │   ├── Post.js
│   │   ├── Template.js
│   │   └── Notification.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── postController.js
│   │   ├── templateController.js
│   │   └── notificationController.js
│   └── routes/
│       ├── authRoutes.js
│       ├── eventRoutes.js
│       ├── postRoutes.js
│       ├── templateRoutes.js
│       └── notificationRoutes.js
└── client/
    ├── vite.config.js
    ├── index.html
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── context/
        │   └── AuthContext.jsx
        ├── services/
        │   └── api.js
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── Navbar.jsx
        │   ├── Modal.jsx
        │   ├── Toast.jsx
        │   ├── ConfirmationDialog.jsx
        │   ├── ConflictModal.jsx
        │   └── ImageEditorModal.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── DashboardPage.jsx
            ├── EventsPage.jsx
            ├── PostsPage.jsx
            ├── TemplatesPage.jsx
            ├── CalendarPage.jsx
            ├── AnalyticsPage.jsx
            └── NotificationsPage.jsx
```
