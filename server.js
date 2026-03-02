const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/donor', require('./routes/donorRoutes'));
app.use('/api/hospital', require('./routes/hospitalRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.get('/', (req, res) => {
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


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));