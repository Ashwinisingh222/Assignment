# ConnectHire - Freelance Job Platform

ConnectHire is a modern web application that connects developers (Job Seekers) with companies/individuals (Employers) for freelance and part-time opportunities. Built with React, Node.js, Express, and MongoDB, it provides a comprehensive platform for job posting, application management, and talent discovery.

## 🚀 Features

### For Job Seekers
- **Profile Management**: Create detailed profiles with skills, experience, projects, and certifications
- **Job Discovery**: Browse and search for freelance and part-time opportunities
- **Application Tracking**: Monitor application status and receive notifications
- **Resume Upload**: Upload and manage professional resumes
- **Skill Showcase**: Display technical skills, projects, and portfolio links

### For Employers
- **Job Posting**: Create detailed job listings with requirements and compensation
- **Talent Discovery**: Browse developer profiles and find the perfect match
- **Application Management**: Review, accept, or reject applications with feedback
- **Company Profiles**: Showcase company information and culture
- **Communication**: Direct messaging with candidates

### Platform Features
- **Role-based Authentication**: Secure JWT-based authentication for different user types
- **Real-time Notifications**: Stay updated with application status changes
- **Advanced Search & Filtering**: Find jobs or talent based on skills, location, and preferences
- **Responsive Design**: Modern UI that works on desktop, tablet, and mobile
- **File Upload**: Support for resumes, profile pictures, and company logos

## 🛠 Tech Stack

### Frontend
- **React 18** - Modern UI library
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Framer Motion** - Smooth animations
- **React Query** - Data fetching and caching
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **React Icons** - Icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Express Validator** - Input validation

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd connecthire
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/connecthire
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   CLIENT_URL=http://localhost:3000
   ```

4. **Create uploads directory**
   ```bash
   mkdir uploads
   ```

5. **Start the server**
   ```bash
   npm run server
   ```

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

### Running Both Servers

From the root directory:
```bash
npm run dev
```

This will start both the backend server (port 5000) and frontend development server (port 3000).

## 🗄 Database Schema

### Users
- Authentication and role management
- Profile completion status
- Account verification

### Profiles
- **Job Seeker Profiles**: Skills, experience, projects, certifications
- **Employer Profiles**: Company information, industry, size

### Jobs
- Job details, requirements, compensation
- Application tracking and status management
- Search and filtering capabilities

### Applications
- Application data with cover letters and resumes
- Status tracking (pending, reviewing, accepted, rejected)
- Communication between parties

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Profiles
- `POST /api/profile` - Create/update profile
- `GET /api/profile` - Get user's profile
- `GET /api/profile/:id` - Get profile by ID
- `PUT /api/profile` - Update profile
- `GET /api/profile/jobseekers` - Get job seeker profiles (employers only)

### Jobs
- `POST /api/jobs` - Create job posting (employers only)
- `GET /api/jobs` - Get all jobs with filtering
- `GET /api/jobs/:id` - Get job by ID
- `PUT /api/jobs/:id` - Update job (owner only)
- `DELETE /api/jobs/:id` - Delete job (owner only)
- `GET /api/jobs/employer/my-jobs` - Get employer's jobs

### Applications
- `POST /api/applications` - Apply to job (job seekers only)
- `GET /api/applications/jobseeker/my-applications` - Get job seeker's applications
- `GET /api/applications/employer/applications` - Get employer's applications
- `GET /api/applications/:id` - Get application by ID
- `PATCH /api/applications/:id/status` - Update application status
- `POST /api/applications/:id/message` - Add message to application

## 🎨 UI Components

The application uses a component-based architecture with reusable UI components:

- **Layout Components**: Navbar, Footer, Layout wrapper
- **Form Components**: Input fields, buttons, file uploads
- **Card Components**: Job cards, profile cards, application cards
- **Modal Components**: Application forms, profile views
- **Loading Components**: Spinners, skeletons

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for password security
- **Input Validation**: Server-side validation with express-validator
- **File Upload Security**: File type and size validation
- **CORS Configuration**: Cross-origin resource sharing setup
- **Rate Limiting**: API rate limiting for abuse prevention

## 🚀 Deployment

### Backend Deployment (Heroku)
1. Create a Heroku app
2. Set environment variables
3. Deploy using Git:
   ```bash
   heroku git:remote -a your-app-name
   git push heroku main
   ```

### Frontend Deployment (Netlify/Vercel)
1. Build the production version:
   ```bash
   cd client
   npm run build
   ```
2. Deploy the `build` folder to your preferred hosting service

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-jwt-secret
CLIENT_URL=https://your-frontend-domain.com
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation

## 🔮 Future Enhancements

- **Real-time Chat**: WebSocket-based messaging system
- **Video Interviews**: Integrated video calling for interviews
- **Payment Integration**: Stripe/PayPal for job payments
- **Advanced Analytics**: Dashboard analytics for both user types
- **Mobile App**: React Native mobile application
- **AI Matching**: Machine learning for job-candidate matching
- **Multi-language Support**: Internationalization (i18n)
- **Advanced Search**: Elasticsearch integration for better search

---

**ConnectHire** - Connecting talent with opportunities, one project at a time! 🚀
