# Health Project Web Application

A modern React-based web application built with Vite for comprehensive health management, medical profile tracking, and healthcare services.

## 🚀 Features

- **User Authentication**: Secure login and registration
- **Dashboard**: Health overview and quick stats
- **Medical Profile Management**: View and edit medical information
- **Medication Management**: Track medications and schedules
- **Appointment Calendar**: Schedule and manage appointments
- **Symptom Checker**: AI-powered symptom analysis
- **Emergency Services**: Emergency contact management and facility locator
- **Family Members**: Manage health information for family members
- **Health Analytics**: Charts and visualizations of health data
- **Real-time Notifications**: Live updates and alerts
- **Responsive Design**: Works on desktop and tablet devices

## 📋 Prerequisites

- Node.js v16 or higher
- npm or yarn package manager

## 🛠️ Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd Frontend_Web
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the Frontend_Web directory with required environment variables:
   ```
   VITE_API_URL=http://your-backend-url:5000/api
   VITE_SOCKET_URL=http://your-backend-url:5000
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## 🚀 Running the Project

### Development Mode
```bash
npm run dev
```
Starts Vite development server with hot module replacement.

### Production Build
```bash
npm run build
```
Creates optimized production build in `dist/` directory.

### Preview Build
```bash
npm run preview
```
Previews the production build locally.

### Linting
```bash
npm run lint
```
Runs ESLint to check code quality.

## 📁 Project Structure

```
Frontend_Web/
├── src/
│   ├── api/                 # API service integration
│   │   ├── axios.js         # Axios instance configuration
│   │   ├── auth.api.js
│   │   ├── medications.api.js
│   │   ├── calendar.api.js
│   │   └── ...
│   ├── components/
│   │   ├── common/         # Reusable UI components
│   │   ├── layout/         # Layout components (header, sidebar, footer)
│   │   ├── emergency/      # Emergency services components
│   │   ├── family/         # Family management components
│   │   ├── medications/    # Medication tracking components
│   │   ├── calendar/       # Calendar and appointment components
│   │   └── symptoms/       # Symptom checker components
│   ├── context/            # React Context (Auth, Notifications, etc.)
│   ├── hooks/              # Custom React hooks
│   ├── pages/              # Page components
│   ├── utils/              # Utility functions
│   ├── theme/              # Theme and styling
│   ├── App.jsx             # Root component
│   ├── index.css           # Global styles
│   └── main.jsx            # Application entry point
├── public/                 # Static assets
├── vite.config.js         # Vite configuration
├── tailwind.config.js     # Tailwind CSS configuration
├── eslint.config.js       # ESLint configuration
├── index.html             # HTML template
└── package.json           # Dependencies and scripts
```

## 🎨 UI/Design

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **Responsive Design**: Mobile-first approach
- **Dark Mode Ready**: Support for light and dark themes

### Components
- Form inputs with validation
- Data tables and lists
- Modal dialogs
- Tabs and navigation
- Cards and layout components
- Loading states and error boundaries

## 📊 Key Features

### Dashboard
- Health summary cards
- Recent appointments
- Upcoming reminders
- Quick action buttons

### Medical Profile
- Personal health information
- Medical history
- Allergies and conditions
- Medications list

### Appointment Calendar
- Visual calendar display
- Appointment scheduling
- Appointment details
- Reminder notifications

### Symptom Checker
- Multi-symptom input form
- AI-powered analysis
- Severity assessment
- Recommendations and guidance

### Medication Tracking
- Current medications list
- Dosage and schedule information
- Medication history
- Export to PDF

### Emergency Services
- Emergency contact list
- Nearby facilities map
- Quick emergency protocols
- Facility information and ratings

## 🔐 Authentication

- JWT-based authentication
- Secure token storage in localStorage
- Automatic token refresh
- Protected routes
- Role-based access control ready

## 📦 Key Dependencies

- **react**: UI library
- **react-dom**: React DOM rendering
- **react-router-dom**: Client-side routing
- **axios**: HTTP client
- **react-hook-form**: Form state management
- **zod**: Schema validation
- **tailwindcss**: Utility CSS framework
- **lucide-react**: Icon library
- **recharts**: Chart and graph library
- **react-leaflet**: Map component
- **leaflet**: Mapping library
- **socket.io-client**: Real-time communication
- **date-fns**: Date utilities

## 🛠️ Development Tools

- **Vite**: Fast build tool and dev server
- **ESLint**: Code quality and style checking
- **Tailwind CSS**: CSS framework

## 🚀 Performance

- Lazy loading of routes
- Code splitting with dynamic imports
- Optimized bundle size
- CSS purging in production
- Image optimization

## 🔒 Security Features

- HTTPS for API requests
- JWT token management
- Input validation on all forms
- CORS configuration
- XSS protection with React
- CSRF token handling

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run linting: `npm run lint`
4. Run build: `npm run build`
5. Submit a pull request

## 📄 License

ISC

## 📞 Support

For issues or questions, please open an issue in the repository.

## 🚀 Future Enhancements

- Progressive Web App (PWA) support
- Offline functionality with Service Workers
- Advanced health analytics and reports
- Integration with wearable devices
- Multi-language support
- Accessibility improvements (WCAG 2.1)
