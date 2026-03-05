# SocialX — Full Stack Social Media App

Built with **ASP.NET Core 8**, **Entity Framework Core**, **SQLite**, **Bootstrap 5**, and vanilla **JS/AJAX**.

---

## 🚀 Quick Start

### Requirements
- [.NET 8 SDK](https://dotnet.microsoft.com/download)

### Run
```bash
cd SocialX
dotnet run
```

Open http://localhost:5000 in your browser.

> The database is auto-created and seeded on first run.

---

## 🔑 Demo Accounts
| Email | Password |
|---|---|
| alice@demo.com | password123 |
| bob@demo.com | password123 |
| carol@demo.com | password123 |

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | ASP.NET Core 8 Web API |
| ORM | Entity Framework Core 8 |
| Database | SQLite (auto-migrated) |
| Auth | JWT Bearer Tokens + BCrypt |
| Frontend | HTML5, Bootstrap 5, Vanilla JS |
| AJAX | Fetch API with JWT headers |
| Media | File upload → /wwwroot/uploads |

---

## 📁 Project Structure
```
SocialX/
├── Controllers/
│   ├── AuthController.cs       # Login, Register, Forgot/Reset Password
│   ├── PostsController.cs      # CRUD Posts, Likes, Comments, Views
│   └── UsersController.cs      # Profile, Avatar, Stats
├── Data/
│   └── AppDbContext.cs         # EF Core DbContext + seed data
├── Models/
│   └── Models.cs               # User, Post, Like, Comment, PostView
├── wwwroot/
│   ├── index.html              # Single-page app shell
│   ├── css/app.css             # Dark theme CSS
│   ├── js/
│   │   ├── api.js              # AJAX API wrapper
│   │   └── app.js              # App logic (auth, feed, profile, media)
│   └── uploads/                # Uploaded media files
├── Program.cs                  # App bootstrap + middleware
├── appsettings.json            # JWT config
└── SocialX.csproj              # NuGet packages
```

---

## ✨ Features
- ✅ JWT Authentication (Login / Register / Forgot Password)
- ✅ Create posts with **Photo** or **Video** upload
- ✅ Drag & drop media into compose box
- ✅ Lightbox for full-size photo viewing
- ✅ Like / Unlike posts
- ✅ Nested comments with replies
- ✅ Post views tracking
- ✅ Edit & delete own posts
- ✅ Edit profile + upload avatar
- ✅ Stats widget (posts, likes, views, comments)
- ✅ Members list
- ✅ Soft delete (posts/comments never hard-deleted)
- ✅ Auto DB migration + seed data on startup

---

## 🔧 Migrations (if needed)
```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

Or just run `dotnet run` — migrations apply automatically.
