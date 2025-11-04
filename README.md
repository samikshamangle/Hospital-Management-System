# 🏥 Hospital Management System (MERN Stack)

A complete Hospital Management System built with MongoDB, Express.js, React, and Node.js. This project is designed to be beginner-friendly with clear documentation and well-commented code.

## 📋 Features

- **User Authentication**: JWT-based authentication with role-based access control
- **Multiple User Roles**: Admin, Doctor, Patient, Nurse, and Receptionist
- **Role-Based Dashboards**: Customized dashboards for each user role
- **Appointment Management**: Create, view, update, and manage appointments
- **Patient Management**: Comprehensive patient records management
- **Doctor Directory**: Browse and search doctors by specialization
- **Document Management**: Upload, download, and verify medical documents
- **Analytics Dashboard**: Statistics and insights for administrators
- **Search & Pagination**: Efficient data browsing with search and pagination
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 🛠️ Tech Stack

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web framework
- **MongoDB**: NoSQL database
- **Mongoose**: MongoDB object modeling
- **JWT**: Authentication tokens
- **Multer**: File upload handling
- **bcryptjs**: Password hashing

### Frontend
- **React.js**: UI library
- **React Router**: Navigation
- **Axios**: HTTP client
- **CSS3**: Styling

## 📁 Project Structure

```
hospital-management-system/
├── backend/
│   ├── models/          # MongoDB models (User, Appointment, Document)
│   ├── routes/          # API routes
│   ├── middleware/      # Authentication middleware
│   ├── uploads/         # Uploaded files storage
│   ├── server.js        # Express server entry point
│   └── package.json     # Backend dependencies
│
├── frontend/
│   ├── public/          # Public assets
│   ├── src/
│   │   ├── components/  # Reusable React components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context (Auth)
│   │   ├── App.js       # Main app component
│   │   └── index.js    # React entry point
│   └── package.json     # Frontend dependencies
│
└── README.md            # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd hospital-management-system
   ```

2. **Set up the Backend**

   ```bash
   cd backend
   npm install
   ```

   Create a `.env` file in the `backend` folder:
   ```env
   MONGODB_URI=mongodb://localhost:27017/hospital_management
   JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
   PORT=5000
   FRONTEND_URL=http://localhost:3000
   ```

   Start the backend server:
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

   The backend will run on `http://localhost:5000`

3. **Set up the Frontend**

   Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   npm install
   ```

   Create a `.env` file in the `frontend` folder (optional):
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

   Start the frontend development server:
   ```bash
   npm start
   ```

   The frontend will run on `http://localhost:3000`

### Initial Setup

1. **MongoDB Setup**
   - Install MongoDB locally, or
   - Use MongoDB Atlas (free cloud database):
     - Create an account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
     - Create a cluster and get your connection string
     - Update `MONGODB_URI` in backend `.env` file

2. **Create First Admin User**
   - Start both backend and frontend servers
   - Navigate to `http://localhost:3000/register`
   - Register a new user with role "admin"
   - Login with your admin credentials

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - Get all users (Admin/Receptionist)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Deactivate user (Admin)

### Patients
- `GET /api/patients` - Get all patients
- `GET /api/patients/:id` - Get patient by ID
- `POST /api/patients` - Create patient (Admin/Receptionist)

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor by ID
- `POST /api/doctors` - Create doctor (Admin)

### Appointments
- `GET /api/appointments` - Get appointments
- `GET /api/appointments/:id` - Get appointment by ID
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id` - Update appointment
- `DELETE /api/appointments/:id` - Delete appointment

### Documents
- `GET /api/documents` - Get documents
- `GET /api/documents/:id` - Get document by ID
- `POST /api/documents` - Upload document (Doctor/Admin)
- `GET /api/documents/:id/download` - Download document
- `PUT /api/documents/:id/verify` - Verify document (Admin)
- `DELETE /api/documents/:id` - Delete document

### Analytics
- `GET /api/analytics/dashboard` - Get dashboard stats (Admin)
- `GET /api/analytics/doctor/:id` - Get doctor stats

## 👥 User Roles & Permissions

### Admin
- Full system access
- Manage all users, appointments, and documents
- View analytics and statistics
- Verify documents

### Doctor
- View assigned appointments
- Upload documents for patients
- Update appointment status
- View patient records

### Patient
- View own appointments
- Book new appointments
- Download own documents
- View own profile

### Nurse
- View appointments
- View patient records
- Assist with appointment management

### Receptionist
- Register new patients
- Manage appointments
- View patient records
- View doctor schedules

## 🎨 Frontend Routes

- `/login` - Login page
- `/register` - Registration page
- `/admin/dashboard` - Admin dashboard
- `/doctor/dashboard` - Doctor dashboard
- `/patient/dashboard` - Patient dashboard
- `/nurse/dashboard` - Nurse dashboard
- `/receptionist/dashboard` - Receptionist dashboard
- `/patients` - Patient list
- `/doctors` - Doctor list
- `/appointments` - Appointment management
- `/documents` - Document management
- `/admin/analytics` - Analytics (Admin only)
- `/profile` - User profile

## 📝 Usage Examples

### Creating an Appointment (Patient)
1. Login as a patient
2. Navigate to "Appointments"
3. Click "New Appointment"
4. Select doctor, date, time, and reason
5. Submit the form

### Uploading a Document (Doctor)
1. Login as a doctor
2. Navigate to "Documents"
3. Click "Upload Document"
4. Select patient, enter title and description
5. Choose file and upload

### Viewing Analytics (Admin)
1. Login as admin
2. Navigate to "Analytics"
3. View comprehensive statistics and insights

## 🔧 Configuration

### Backend Configuration
Edit `backend/.env`:
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `PORT`: Backend server port
- `FRONTEND_URL`: Frontend URL for CORS

### Frontend Configuration
Edit `frontend/.env`:
- `REACT_APP_API_URL`: Backend API URL

## 🚢 Deployment

### Backend Deployment (Render)

1. Push your code to GitHub
2. Create a new Web Service on [Render](https://render.com)
3. Connect your GitHub repository
4. Configure:
   - Build Command: `cd backend && npm install`
   - Start Command: `cd backend && npm start`
   - Environment Variables: Add all variables from `.env`

### Frontend Deployment (Vercel)

1. Push your code to GitHub
2. Import project on [Vercel](https://vercel.com)
3. Configure:
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `build`
   - Environment Variables: Add `REACT_APP_API_URL` with your backend URL

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check `MONGODB_URI` in `.env`
   - For MongoDB Atlas, whitelist your IP address

2. **CORS Errors**
   - Update `FRONTEND_URL` in backend `.env`
   - Ensure backend CORS is configured correctly

3. **Authentication Issues**
   - Clear browser localStorage
   - Check JWT_SECRET is set correctly
   - Verify token expiration

4. **File Upload Fails**
   - Check `uploads` folder exists in backend
   - Verify file size limits
   - Check file type restrictions

## 📖 Learning Resources

This project is designed for learning. Key concepts demonstrated:

- **RESTful API Design**: Clean, organized API endpoints
- **Authentication & Authorization**: JWT tokens and role-based access
- **Database Modeling**: MongoDB schemas and relationships
- **File Upload**: Multer middleware for document handling
- **React Patterns**: Context API, hooks, and component structure
- **Responsive Design**: Mobile-first CSS approach

## 🤝 Contributing

This is a learning project. Feel free to:
- Fork the repository
- Make improvements
- Add new features
- Fix bugs
- Improve documentation

## 📄 License

This project is open source and available for educational purposes.

## 🙏 Acknowledgments

Built as a comprehensive learning project for understanding MERN stack development.

## 📞 Support

For questions or issues:
1. Check the code comments for explanations
2. Review the API documentation above
3. Check console logs for error messages
4. Verify environment variables are set correctly

---

**Happy Coding! 🎉**

