# Kartik's 2027 planner

## 1. MongoDB Atlas
1. Create a free cluster at mongodb.com/atlas.
2. Database Access: add a user with a strong password and read/write access.
3. Network Access: allow 0.0.0.0/0 (Vercel's IPs change), so the strong password matters.
4. Connect > Drivers: copy the connection string and put your password in it.

## 2. Run locally
    npm install
    cp .env.example .env.local   # fill in the three values
    npx vercel dev

## 3. Deploy
Push to a GitHub repo, import it at vercel.com (Framework preset: Other), add MONGODB_URI,
JWT_SECRET and SIGNUP_CODE under Environment Variables, then deploy.

First visit: enter username, password and your invite code, then "Create account".

Sync note: if two devices edit at the same time, the last save wins.
