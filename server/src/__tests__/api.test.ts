import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../app';
import { prisma } from '../utils/prisma';

const app = createApp();

describe('JANASATHI Complete Backend API Audit & Verification', () => {
  let citizenToken: string;
  let citizenUserId: string;
  let citizenRefreshToken: string;

  let volunteerToken: string;
  let volunteerUserId: string;

  let ngoToken: string;
  let ngoOrgId: string;

  let adminToken: string;
  let adminUserId: string;

  let createdComplaintTrackingId: string;
  let createdAssistanceRequestId: string;
  let createdServiceId: string;
  let createdSchemeId: string;
  let notificationId: string;
  let resetTokenReceived: string;

  const timestamp = Date.now();
  const testCitizenEmail = `audit.citizen.${timestamp}@janasathi.in`;
  const testVolunteerEmail = `audit.volunteer.${timestamp}@janasathi.in`;
  const testNgoEmail = `audit.ngo.${timestamp}@janasathi.in`;

  // ==========================================
  // 1. SYSTEM HEALTHCHECK & ROUTING
  // ==========================================
  describe('System Health & Routing', () => {
    it('GET /api/health should return 200 UP for Davanagere, Karnataka', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('UP');
      expect(res.body.platform).toBe('JANASATHI');
      expect(res.body.region).toContain('Davanagere');
      expect(res.body.timestamp).toBeDefined();
    });

    it('GET /api/non-existent-route should return 404 cleanly', async () => {
      const res = await request(app).get('/api/non-existent-route');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Route not found');
    });
  });

  // ==========================================
  // 2. AUTHENTICATION & REGISTRATION
  // ==========================================
  describe('Authentication & User Registration', () => {
    it('POST /api/auth/register/citizen should successfully register a citizen and return tokens', async () => {
      const res = await request(app)
        .post('/api/auth/register/citizen')
        .send({
          name: 'Basavaraj Bommai',
          email: testCitizenEmail,
          phone: '9845011122',
          password: 'Password@123',
          preferredLanguage: 'Kannada',
          district: 'Davanagere',
          city: 'Davanagere',
          address: '#45, PJ Extension, Davanagere',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.refreshToken).toBeDefined();
      expect(res.body.user.role).toBe('CITIZEN');
      expect(res.body.user.email).toBe(testCitizenEmail.toLowerCase());

      citizenToken = res.body.token;
      citizenUserId = res.body.user.id;
      citizenRefreshToken = res.body.refreshToken;
    });

    it('POST /api/auth/register/citizen should fail on duplicate email', async () => {
      const res = await request(app)
        .post('/api/auth/register/citizen')
        .send({
          name: 'Duplicate Citizen',
          email: testCitizenEmail,
          phone: '9845011122',
          password: 'Password@123',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('already registered');
    });

    it('POST /api/auth/register/citizen should reject invalid form payload (Zod validation)', async () => {
      const res = await request(app)
        .post('/api/auth/register/citizen')
        .send({
          name: 'A', // min 2
          email: 'invalid-email',
          phone: '123', // min 10
          password: '123', // min 6
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Validation failed');
      expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
    });

    it('POST /api/auth/register/volunteer should successfully register a volunteer', async () => {
      const res = await request(app)
        .post('/api/auth/register/volunteer')
        .send({
          name: 'Mallikarjun Swamy',
          email: testVolunteerEmail,
          phone: '9740199988',
          password: 'Volunteer@123',
          preferredLanguage: 'English',
          district: 'Davanagere',
          city: 'Davanagere',
          skills: ['First Aid', 'Grocery Transport', 'Elderly Care'],
          preferredAreas: ['Vidyanagar', 'PJ Extension'],
          availability: 'WEEKENDS',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('VOLUNTEER');
      expect(res.body.user.volunteerProfile).toBeDefined();

      volunteerToken = res.body.token;
      volunteerUserId = res.body.user.id;
    });

    it('POST /api/auth/register/ngo should successfully register an NGO pending verification', async () => {
      const res = await request(app)
        .post('/api/auth/register/ngo')
        .send({
          name: 'Dr. Girish Karnad',
          email: testNgoEmail,
          phone: '9448077766',
          password: 'NgoPass@123',
          organizationName: `Davanagere Seva Samiti ${timestamp}`,
          registrationNumber: `KA-DVG-SOC-${timestamp}`,
          description: 'Non-profit dedicated to urban medical aid and social education in Davanagere district.',
          serviceAreas: ['Davanagere City', 'Harihar'],
          contactEmail: testNgoEmail,
          contactPhone: '9448077766',
          address: 'Gandhi Circle, Davanagere - 577002',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('NGO');
      expect(res.body.user.organization.verificationStatus).toBe('PENDING');

      ngoToken = res.body.token;
      ngoOrgId = res.body.user.organization.id;
    });

    it('POST /api/auth/login should authenticate seeded admin user', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@janasathi.in',
          password: 'Admin@123',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('ADMIN');
      adminToken = res.body.token;
      adminUserId = res.body.user.id;
    });

    it('POST /api/auth/login should reject bad password with 401', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'admin@janasathi.in',
          password: 'IncorrectPassword',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('POST /api/auth/refresh-token should issue a new JWT token using refresh token', async () => {
      const res = await request(app)
        .post('/api/auth/refresh-token')
        .send({ refreshToken: citizenRefreshToken });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });

    it('POST /api/auth/refresh-token should reject invalid token with 401', async () => {
      const res = await request(app)
        .post('/api/auth/refresh-token')
        .send({ refreshToken: 'invalid.jwt.token' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('POST /api/auth/forgot-password should generate reset token', async () => {
      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: testCitizenEmail });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.resetToken).toBeDefined();
      resetTokenReceived = res.body.resetToken;
    });

    it('POST /api/auth/reset-password should reset password with valid token', async () => {
      const res = await request(app)
        .post('/api/auth/reset-password')
        .send({
          token: resetTokenReceived,
          newPassword: 'NewCitizenPassword@123',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify login with new password
      const loginRes = await request(app)
        .post('/api/auth/login')
        .send({
          email: testCitizenEmail,
          password: 'NewCitizenPassword@123',
        });

      expect(loginRes.status).toBe(200);
      expect(loginRes.body.success).toBe(true);
    });
  });

  // ==========================================
  // 3. USER PROFILE MANAGEMENT
  // ==========================================
  describe('User Profile & RBAC', () => {
    it('GET /api/auth/profile should require authentication', async () => {
      const res = await request(app).get('/api/auth/profile');
      expect(res.status).toBe(401);
    });

    it('GET /api/auth/profile should return authenticated user profile', async () => {
      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${citizenToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe(testCitizenEmail.toLowerCase());
      expect(res.body.user.role).toBe('CITIZEN');
    });

    it('PUT /api/auth/profile should update profile fields safely', async () => {
      const res = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${citizenToken}`)
        .send({
          name: 'Basavaraj B. Patil',
          phone: '9845099999',
          preferredLanguage: 'Kannada',
          address: 'Ward 12, Vidyanagar, Davanagere',
          occupation: 'Civil Contractor',
          annualIncome: 250000,
          age: 38,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.profile.address).toContain('Vidyanagar');
      expect(res.body.profile.occupation).toBe('Civil Contractor');
    });
  });

  // ==========================================
  // 4. ESSENTIAL SERVICES API
  // ==========================================
  describe('Essential Public Services Directory', () => {
    it('GET /api/services/categories should return all 10 service categories', async () => {
      const res = await request(app).get('/api/services/categories');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.categories.length).toBeGreaterThanOrEqual(10);
    });

    it('GET /api/services should return verified services with category filtering', async () => {
      const res = await request(app).get('/api/services?category=HOSPITALS&district=Davanagere');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBeGreaterThanOrEqual(1);
      expect(res.body.services[0].categoryCode).toBe('HOSPITALS');
    });

    it('POST /api/services should reject citizen with 403 Forbidden', async () => {
      const res = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${citizenToken}`)
        .send({
          name: 'Fake Clinic',
          categoryCode: 'CLINICS',
          address: 'Test Address',
          latitude: 14.46,
          longitude: 75.92,
          phone: '9876543210',
        });

      expect(res.status).toBe(403);
    });

    it('POST /api/services should allow Admin to add verified public service', async () => {
      const res = await request(app)
        .post('/api/services')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: `Davanagere Trauma Care Annex ${timestamp}`,
          categoryCode: 'HOSPITALS',
          address: 'District Hospital Complex, Davanagere',
          district: 'Davanagere',
          city: 'Davanagere',
          latitude: 14.4635,
          longitude: 75.9225,
          phone: '08192-230999',
          emergencyPhone: '108',
          openingHours: '24/7',
          isVerified: true,
          sourceOfInfo: 'District Administration Official Order',
          description: 'Emergency trauma addition for northern taluk referrals.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.service.id).toBeDefined();
      createdServiceId = res.body.service.id;
    });

    it('GET /api/services/:id should return service details and favorite status', async () => {
      const res = await request(app)
        .get(`/api/services/${createdServiceId}`)
        .set('Authorization', `Bearer ${citizenToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.service.id).toBe(createdServiceId);
      expect(res.body.service.isFavorite).toBe(false);
    });

    it('POST /api/services/:id/favorite should toggle service bookmark', async () => {
      // Add favorite
      const addRes = await request(app)
        .post(`/api/services/${createdServiceId}/favorite`)
        .set('Authorization', `Bearer ${citizenToken}`);

      expect(addRes.status).toBe(200);
      expect(addRes.body.isFavorite).toBe(true);

      // Remove favorite
      const removeRes = await request(app)
        .post(`/api/services/${createdServiceId}/favorite`)
        .set('Authorization', `Bearer ${citizenToken}`);

      expect(removeRes.status).toBe(200);
      expect(removeRes.body.isFavorite).toBe(false);
    });

    it('PUT /api/services/:id should update service details by Admin', async () => {
      const res = await request(app)
        .put(`/api/services/${createdServiceId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          phone: '08192-230888',
          description: 'Updated trauma annex description.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.service.phone).toBe('08192-230888');
    });

    it('DELETE /api/services/:id should remove service by Admin', async () => {
      const res = await request(app)
        .delete(`/api/services/${createdServiceId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      // Verify 404 after deletion
      const checkRes = await request(app).get(`/api/services/${createdServiceId}`);
      expect(checkRes.status).toBe(404);
    });
  });

  // ==========================================
  // 5. GOVERNMENT SCHEMES API
  // ==========================================
  describe('Government Welfare Schemes Discovery & Eligibility', () => {
    it('GET /api/schemes/categories should return scheme categories', async () => {
      const res = await request(app).get('/api/schemes/categories');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.categories.length).toBeGreaterThanOrEqual(10);
    });

    it('GET /api/schemes should list active Karnataka welfare schemes', async () => {
      const res = await request(app).get('/api/schemes');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.schemes.length).toBeGreaterThanOrEqual(4);
    });

    it('POST /api/schemes/check-eligibility should score and recommend matching schemes', async () => {
      const res = await request(app)
        .post('/api/schemes/check-eligibility')
        .send({
          gender: 'Female',
          age: 34,
          annualIncome: 140000,
          occupation: 'Homemaker',
          isBPL: true,
          state: 'Karnataka',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.recommendations.length).toBeGreaterThan(0);
      expect(res.body.recommendations[0].matchScore).toBeGreaterThanOrEqual(50);
      expect(res.body.disclaimer).toContain('respective government authority');
    });

    it('POST /api/schemes should allow Admin to register a new government scheme', async () => {
      const res = await request(app)
        .post('/api/schemes')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: `Davanagere Weavers Subsidy Scheme ${timestamp}`,
          shortDescription: 'Subsidized electricity and thread grant for traditional weavers.',
          detailedDescription: 'Full details of Karnataka Handloom and Textile Department grant for Davanagere weavers.',
          state: 'Karnataka',
          categoryCode: 'EMPLOYMENT',
          eligibilityCriteria: ['Must be a resident of Karnataka', 'Registered artisan weaver with Department of Handlooms'],
          benefits: ['₹5,000 monthly raw material subsidy', 'Up to 250 units free power'],
          requiredDocuments: ['Aadhaar Card', 'Artisan Registration Card', 'Bank Passbook'],
          applicationProcess: ['Submit form at District Handlooms Office, Davanagere'],
          officialWebsite: 'https://karnataka.gov.in/handlooms',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.scheme.id).toBeDefined();
      createdSchemeId = res.body.scheme.id;
    });

    it('POST /api/schemes/:id/save should bookmark scheme for citizen', async () => {
      const saveRes = await request(app)
        .post(`/api/schemes/${createdSchemeId}/save`)
        .set('Authorization', `Bearer ${citizenToken}`);

      expect(saveRes.status).toBe(200);
      expect(saveRes.body.isSaved).toBe(true);
    });

    it('DELETE /api/schemes/:id should allow Admin to remove scheme', async () => {
      const res = await request(app)
        .delete(`/api/schemes/${createdSchemeId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const checkRes = await request(app).get(`/api/schemes/${createdSchemeId}`);
      expect(checkRes.status).toBe(404);
    });
  });

  // ==========================================
  // 6. CIVIC COMPLAINTS & GRIEVANCE REDRESSAL
  // ==========================================
  describe('Civic Grievance Reporting System', () => {
    it('GET /api/complaints/departments should list official municipal departments', async () => {
      const res = await request(app).get('/api/complaints/departments');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.departments.length).toBeGreaterThanOrEqual(5);
    });

    it('POST /api/complaints should submit citizen complaint with tracking ID and updates', async () => {
      const res = await request(app)
        .post('/api/complaints')
        .set('Authorization', `Bearer ${citizenToken}`)
        .send({
          title: 'Damaged drainage manhole lid near Bapuji Bank',
          category: 'DRAINAGE',
          description: 'A broken cement manhole lid is completely open, creating a severe falling hazard for pedestrians.',
          priority: 'HIGH',
          district: 'Davanagere',
          city: 'Davanagere',
          locality: 'PJ Extension, Near Bapuji Bank',
          latitude: 14.4645,
          longitude: 75.9215,
          imageUrls: ['https://images.unsplash.com/photo-1541888946425-d0fbb186156f'],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.trackingId).toMatch(/^JNS-\d{4}-\d{5}(-\d{4})?$/);
      expect(res.body.complaint.status).toBe('SUBMITTED');
      expect(res.body.complaint.updates.length).toBe(1);

      createdComplaintTrackingId = res.body.trackingId;
    });

    it('GET /api/complaints/:trackingId should return complaint timeline', async () => {
      const res = await request(app).get(`/api/complaints/${createdComplaintTrackingId}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.complaint.trackingId).toBe(createdComplaintTrackingId);
    });

    it('POST /api/complaints/:trackingId/comment should allow citizen to append timeline notes', async () => {
      const res = await request(app)
        .post(`/api/complaints/${createdComplaintTrackingId}/comment`)
        .set('Authorization', `Bearer ${citizenToken}`)
        .send({
          notes: 'Barricade placed temporarily by shopkeepers to prevent accidents.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.update.notes).toContain('Barricade placed');
    });

    it('PATCH /api/complaints/:trackingId/status should reject citizen with 403 Forbidden', async () => {
      const res = await request(app)
        .patch(`/api/complaints/${createdComplaintTrackingId}/status`)
        .set('Authorization', `Bearer ${citizenToken}`)
        .send({
          status: 'RESOLVED',
          notes: 'Attempted self-resolution',
        });

      expect(res.status).toBe(403);
    });

    it('PATCH /api/complaints/:trackingId/status should allow Admin to update status to IN_PROGRESS', async () => {
      const res = await request(app)
        .patch(`/api/complaints/${createdComplaintTrackingId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'IN_PROGRESS',
          departmentId: 'KUWSDB', // resolves by code or id
          notes: 'Davanagere Water Supply & Sewerage Board dispatched replacement cast-iron manhole cover.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.complaint.status).toBe('IN_PROGRESS');
      expect(res.body.complaint.department).toBeDefined();
    });

    it('PATCH /api/complaints/:trackingId/status should allow Admin to mark RESOLVED with official notes', async () => {
      const res = await request(app)
        .patch(`/api/complaints/${createdComplaintTrackingId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'RESOLVED',
          notes: 'Manhole cover replaced and asphalt seal applied.',
          resolutionNotes: 'Site inspected and verified by Junior Engineer Ward 11.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.complaint.status).toBe('RESOLVED');
      expect(res.body.complaint.resolvedAt).toBeDefined();
    });
  });

  // ==========================================
  // 7. COMMUNITY HELP NETWORK & VOLUNTEERING
  // ==========================================
  describe('Community Assistance Network & Volunteer Actions', () => {
    it('POST /api/community/requests should allow citizen to request grocery aid', async () => {
      const res = await request(app)
        .post('/api/community/requests')
        .set('Authorization', `Bearer ${citizenToken}`)
        .send({
          title: 'Grocery kit assistance for elderly bedridden widow',
          assistanceType: 'ELDERLY_SUPPORT',
          description: 'Requires staple food delivery: wheat flour, rice, and pulses for a senior citizen living alone.',
          urgency: 'HIGH',
          district: 'Davanagere',
          city: 'Davanagere',
          approximateArea: 'Near Shamanur Road, Davanagere',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.request.status).toBe('REQUESTED');
      expect(res.body.request.trackingCode).toMatch(/^REQ-DVG-\d{4}-\d{4}(-\d{4})?$/);

      createdAssistanceRequestId = res.body.request.id;
    });

    it('POST /api/community/requests/:id/accept should reject citizen from accepting as volunteer', async () => {
      const res = await request(app)
        .post(`/api/community/requests/${createdAssistanceRequestId}/accept`)
        .set('Authorization', `Bearer ${citizenToken}`)
        .send({ notes: 'Trying to volunteer as citizen' });

      expect(res.status).toBe(403);
    });

    it('POST /api/community/requests/:id/accept should allow volunteer to accept request', async () => {
      const res = await request(app)
        .post(`/api/community/requests/${createdAssistanceRequestId}/accept`)
        .set('Authorization', `Bearer ${volunteerToken}`)
        .send({ notes: 'I live nearby and can deliver the grocery kit tomorrow morning.' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.assignment.status).toBe('ASSIGNED');
    });

    it('POST /api/community/requests/:id/accept should reject duplicate volunteer assignment', async () => {
      const res = await request(app)
        .post(`/api/community/requests/${createdAssistanceRequestId}/accept`)
        .set('Authorization', `Bearer ${volunteerToken}`)
        .send({ notes: 'Trying to accept second time' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('already accepted');
    });

    it('POST /api/community/requests/:id/complete should allow creator citizen or assigned volunteer to complete', async () => {
      const res = await request(app)
        .post(`/api/community/requests/${createdAssistanceRequestId}/complete`)
        .set('Authorization', `Bearer ${citizenToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('GET /api/community/ngos should return verified NGOs directory', async () => {
      const res = await request(app).get('/api/community/ngos');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.ngos.length).toBeGreaterThanOrEqual(1);
      expect(res.body.ngos[0].verificationStatus).toBe('VERIFIED');
    });
  });

  // ==========================================
  // 8. NOTIFICATIONS & AI ASSISTANT
  // ==========================================
  describe('In-App Notifications & AI Assistant', () => {
    it('GET /api/notifications should retrieve citizen notifications', async () => {
      const res = await request(app)
        .get('/api/notifications')
        .set('Authorization', `Bearer ${citizenToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.notifications.length).toBeGreaterThanOrEqual(1);
      notificationId = res.body.notifications[0].id;
    });

    it('PATCH /api/notifications/:id/read should mark notification read', async () => {
      const res = await request(app)
        .patch(`/api/notifications/${notificationId}/read`)
        .set('Authorization', `Bearer ${citizenToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('PATCH /api/notifications/read-all should mark all notifications read', async () => {
      const res = await request(app)
        .patch('/api/notifications/read-all')
        .set('Authorization', `Bearer ${citizenToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('POST /api/ai/chat should answer civic queries in English and Kannada', async () => {
      const enRes = await request(app)
        .post('/api/ai/chat')
        .send({
          message: 'Where is Chigateri District Hospital located in Davanagere?',
          language: 'English',
        });

      expect(enRes.status).toBe(200);
      expect(enRes.body.success).toBe(true);
      expect(enRes.body.reply).toBeDefined();
      expect(enRes.body.sources.length).toBeGreaterThan(0);

      const knRes = await request(app)
        .post('/api/ai/chat')
        .send({
          message: 'ದಾವಣಗೆರೆ ಆಸ್ಪತ್ರೆ ಎಲ್ಲಿದೆ?',
          language: 'Kannada',
        });

      expect(knRes.status).toBe(200);
      expect(knRes.body.success).toBe(true);
      expect(knRes.body.reply).toBeDefined();
    });
  });

  // ==========================================
  // 9. ADMINISTRATION CONSOLE & AUDIT LOGS
  // ==========================================
  describe('Administration Console, Moderation & Audit Trail', () => {
    it('GET /api/admin/metrics should provide aggregated counts and monthly trends', async () => {
      const res = await request(app)
        .get('/api/admin/metrics')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.metrics.totalCitizens).toBeGreaterThanOrEqual(1);
      expect(res.body.metrics.totalVerifiedServices).toBeGreaterThanOrEqual(1);
      expect(res.body.metrics.complaintsByCategory).toBeDefined();
      expect(res.body.metrics.monthlyComplaintTrends.length).toBe(6);
    });

    it('GET /api/admin/users should list all users with role filtering', async () => {
      const res = await request(app)
        .get('/api/admin/users?role=CITIZEN')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.users.length).toBeGreaterThanOrEqual(1);
    });

    it('PATCH /api/admin/users/:id/status should prevent an admin from suspending themselves', async () => {
      const res = await request(app)
        .patch(`/api/admin/users/${adminUserId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false, reason: 'Self suspension attempt' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('cannot suspend their own');
    });

    it('PATCH /api/admin/users/:id/status should allow Admin to suspend and restore a citizen account', async () => {
      // Suspend
      const suspendRes = await request(app)
        .patch(`/api/admin/users/${citizenUserId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: false, reason: 'Temporary administrative audit' });

      expect(suspendRes.status).toBe(200);
      expect(suspendRes.body.user.isActive).toBe(false);

      // Verify suspended citizen cannot log in
      const loginAttempt = await request(app)
        .post('/api/auth/login')
        .send({
          email: testCitizenEmail,
          password: 'NewCitizenPassword@123',
        });

      expect(loginAttempt.status).toBe(403);
      expect(loginAttempt.body.message).toContain('deactivated');

      // Restore
      const restoreRes = await request(app)
        .patch(`/api/admin/users/${citizenUserId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ isActive: true, reason: 'Audit concluded, account restored' });

      expect(restoreRes.status).toBe(200);
      expect(restoreRes.body.user.isActive).toBe(true);
    });

    it('PATCH /api/admin/ngos/:orgId/verify should approve NGO verification', async () => {
      const res = await request(app)
        .patch(`/api/admin/ngos/${ngoOrgId}/verify`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          verificationStatus: 'VERIFIED',
          verificationNotes: 'Verified with Karnataka Societies Act registration number.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.organization.verificationStatus).toBe('VERIFIED');
    });

    it('GET /api/admin/audit-logs should return tamper-evident system audit logs', async () => {
      const res = await request(app)
        .get('/api/admin/audit-logs')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.logs.length).toBeGreaterThanOrEqual(1);
      expect(res.body.logs[0].action).toBeDefined();
    });
  });
});
