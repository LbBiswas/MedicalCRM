# Hospital Management System

A hospital management system built with React, TypeScript, and a local mock backend.

## Features

- **Authentication**: Local username/password auth backed by the included Node server
- **Patient Management**: Complete patient records and medical history
- **Appointment Scheduling**: Efficient appointment booking and management
- **Medical Records**: Secure digital medical records system
- **Department Management**: Hospital department organization
- **Dashboard**: Real-time analytics and key metrics
- **Role-Based Access**: Different access levels for Admin, Doctor, Nurse, and Receptionist

## User Roles

- **Admin**: Full system access including user management, departments, and reports
- **Doctor**: Access to patients, appointments, medical records, and reports
- **Nurse**: Access to patients, appointments, and medical records
- **Receptionist**: Access to patients and appointments

## Setup Instructions

### Prerequisites

1. Node.js 18 or higher

### Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Update the environment variables:
   ```env
   VITE_API_URL=http://localhost:4000/hms/api
   ```

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the local backend:
   ```bash
   npm run dev:server
   ```

3. In a second terminal, start the frontend:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173`

### Demo Login

- Username: `admin`
- Password: `admin123`

## Project Structure

```
src/
├── components/
│   ├── Auth/              # Authentication components
│   ├── Layout/            # Layout components (Header, Sidebar)
│   ├── Dashboard/         # Dashboard components
│   ├── Patients/          # Patient management
│   ├── Appointments/      # Appointment management
│   ├── MedicalRecords/    # Medical records
│   └── Departments/       # Department management
├── contexts/              # React contexts (Auth)
├── config/                # Configuration files
├── services/              # API services
├── types/                 # TypeScript type definitions
└── main.tsx              # Application entry point
```

## Local Backend

The included backend lives in [server/server.cjs](/d:/New%20folder/server/server.cjs:1) and persists mock data in [server/data.json](/d:/New%20folder/server/data.json:1). It exposes local auth plus the patient, doctor, department, medicine, appointment, tax, common-master, and hospital-selection endpoints used by the frontend.

## Development

### Adding New Features

1. Create components in appropriate directories
2. Add route protection using `ProtectedRoute` component
3. Update sidebar navigation with role restrictions
4. Add API service methods for backend integration

### Role Management

Use the `useAuth` hook to check user roles:

```typescript
const { hasRole, hasAnyRole } = useAuth();

// Check single role
if (hasRole('admin')) {
  // Admin only functionality
}

// Check multiple roles
if (hasAnyRole(['doctor', 'nurse'])) {
  // Medical staff functionality
}
```

## Production Deployment

1. Build the application:
   ```bash
   npm run build
   ```

2. Replace the mock backend with your production API
3. Update `VITE_API_URL` for production
4. Deploy the built files to your web server

## Support

For issues and questions, please refer to the documentation or create an issue in the project repository.
