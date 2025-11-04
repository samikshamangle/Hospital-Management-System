# 🚀 Quick Start Guide

Get your Hospital Management System up and running in 5 minutes!

## Step 1: Install Dependencies

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

## Step 2: Set Up Environment Variables

### Backend (.env file in backend folder)
```env
MONGODB_URI=mongodb://localhost:27017/hospital_management
JWT_SECRET=your_super_secret_jwt_key_change_this
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env file in frontend folder) - Optional
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Step 3: Start MongoDB

### Option A: Local MongoDB
Make sure MongoDB is running on your system:
```bash
mongod
```

### Option B: MongoDB Atlas (Cloud - Recommended for beginners)
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a cluster
4. Get your connection string
5. Replace `MONGODB_URI` in backend `.env` with your Atlas connection string

## Step 4: Start the Servers

### Terminal 1 - Backend
```bash
cd backend
npm start
```
Backend will run on: http://localhost:5000

### Terminal 2 - Frontend
```bash
cd frontend
npm start
```
Frontend will run on: http://localhost:3000

## Step 5: Create Your First Account

1. Open http://localhost:3000 in your browser
2. Click "Register"
3. Fill in the form and select "Admin" as the role
4. Click "Register"
5. You'll be automatically logged in!

## ✅ You're All Set!

- Login at: http://localhost:3000/login
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

## 🎯 Next Steps

1. **Create Test Users**: Register users with different roles (Doctor, Patient, Nurse, Receptionist)
2. **Create Doctors**: As admin, you can create doctor profiles
3. **Create Appointments**: Login as patient or receptionist to book appointments
4. **Upload Documents**: Login as doctor to upload patient documents
5. **Explore Dashboards**: Each role has a customized dashboard

## 🐛 Troubleshooting

**MongoDB Connection Error?**
- Make sure MongoDB is running
- Check your MONGODB_URI is correct
- For Atlas: Whitelist your IP address in Atlas dashboard

**Port Already in Use?**
- Backend: Change PORT in .env to another number (e.g., 5001)
- Frontend: React will ask if you want to use another port (usually 3001)

**CORS Errors?**
- Make sure FRONTEND_URL in backend .env matches your frontend URL
- Default is http://localhost:3000

**Module Not Found?**
- Delete node_modules and package-lock.json
- Run `npm install` again

---

Need more help? Check the main README.md file for detailed documentation!

