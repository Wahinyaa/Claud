# Career Intelligence & Employability Readiness

A career guidance system for Kenyan learners: a student mobile app (Expo / React Native), a Django REST backend with four trained scikit-learn models, a MySQL database and an admin dashboard (React + Vite).

- **Full setup guide:** [Setup-Guide.pdf](Setup-Guide.pdf)
- **Interactive demo of how the system works:** open [app-demo.html](app-demo.html) in any browser (offline, nothing to install)

## Quick start

```powershell
git lfs install
git clone https://github.com/Wahinyaa/Claud.git
cd Claud
git lfs pull                     # downloads the trained models in models/
```

Use `git clone`, not "Download ZIP": the ZIP does not include the model files.

**Database:** `CREATE DATABASE career_intelligence CHARACTER SET utf8mb4;`

**Backend** (terminal 1):

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env           # then edit DB_USER / DB_PASSWORD / DJANGO_SECRET_KEY
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 0.0.0.0:8001
```

**Mobile app** (terminal 2): `cd mobile-app`, `npm install`, `npx expo start`. Scan the QR code with Expo Go (same Wi-Fi), or press `w` for the web version.

**Admin dashboard** (optional): `cd admin-dashboard`, `npm install`, `npm run dev`.

KUCCPS cut-off points in the app are sample figures, not official data. Photos are from Unsplash (Unsplash License).
