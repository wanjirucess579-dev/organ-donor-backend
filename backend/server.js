const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { ensureAdminAccount } = require('./controllers/authController');

const app = express();
const frontendDir = path.join(__dirname, '..', 'frontend');

app.use(cors());
app.use(express.json());
app.use(express.static(frontendDir, { extensions: ['html'] }));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/donor', require('./routes/donorRoutes'));
app.use('/api/hospital', require('./routes/hospitalRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.get('/api', (req, res) => {
  res.json({
    message: '🏥 Organ Donor API is running...',
    status: 'Active',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login'
      },
      donor: {
        profile: 'GET /api/donor/profile',
        updateProfile: 'PUT /api/donor/profile'
      },
      hospital: {
        submitRequest: 'POST /api/hospital/request',
        getRequests: 'GET /api/hospital/requests'
      },
      admin: {
        allDonors: 'GET /api/admin/donors',
        allRequests: 'GET /api/admin/requests',
        updateRequest: 'PUT /api/admin/requests/:id'
      }
    }
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'login.html'));
});

app.get('/pages/login', (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'login.html'));
});

app.get('/pages/admin', (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'admin.html'));
});

app.get('/pages/donor', (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'donor.html'));
});

app.get('/pages/hospital', (req, res) => {
  res.sendFile(path.join(frontendDir, 'pages', 'hospital.html'));
});

ensureAdminAccount();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
