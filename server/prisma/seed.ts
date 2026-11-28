import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting JANASATHI database seeding...');

  // 1. Service Categories
  const serviceCategories = [
    { code: 'HOSPITALS', name: 'Hospitals', description: 'Multi-specialty and district general hospitals', icon: 'Hospital' },
    { code: 'CLINICS', name: 'Clinics & PHCs', description: 'Primary health centres and local clinics', icon: 'Stethoscope' },
    { code: 'BLOOD_BANKS', name: 'Blood Banks', description: 'Authorized blood banks and storage centres', icon: 'Droplets' },
    { code: 'PHARMACIES', name: 'Pharmacies & Jan Aushadhi', description: '24/7 pharmacies and generic medicine centres', icon: 'Pill' },
    { code: 'POLICE_STATIONS', name: 'Police Stations', description: 'Law enforcement and women helpdesks', icon: 'ShieldAlert' },
    { code: 'FIRE_STATIONS', name: 'Fire & Emergency Services', description: 'Fire stations and disaster rescue units', icon: 'Flame' },
    { code: 'AMBULANCE_SERVICES', name: 'Ambulance Services', description: '108 emergency and critical care transport', icon: 'Ambulance' },
    { code: 'GOVERNMENT_OFFICES', name: 'Government Offices', description: 'Corporation, Tahsildar, and administrative offices', icon: 'Building2' },
    { code: 'PUBLIC_SHELTERS', name: 'Public Shelters', description: 'Night shelters and urban homeless accommodations', icon: 'Home' },
    { code: 'ACCESSIBILITY_FACILITIES', name: 'Accessibility Facilities', description: 'Rehabilitation centres and assistive support facilities', icon: 'Accessibility' }
  ];

  for (const cat of serviceCategories) {
    await prisma.serviceCategory.upsert({
      where: { code: cat.code },
      update: cat,
      create: cat,
    });
  }
  console.log('✓ Service categories seeded');

  // 2. Scheme Categories
  const schemeCategories = [
    { code: 'EDUCATION', name: 'Education & Learning', description: 'Free books, coaching, and student initiatives', icon: 'GraduationCap' },
    { code: 'SCHOLARSHIPS', name: 'Scholarships & Stipends', description: 'Merit and need-based financial aid for learners', icon: 'Award' },
    { code: 'HEALTHCARE', name: 'Healthcare & Health Insurance', description: 'Free treatment, medical cover, and checkup camps', icon: 'HeartPulse' },
    { code: 'AGRICULTURE', name: 'Agriculture & Farming', description: 'Crop insurance, seeds, fertilizers, and farm loans', icon: 'Sprout' },
    { code: 'EMPLOYMENT', name: 'Employment & Skill Development', description: 'Vocational training, youth stipends, and livelihoods', icon: 'Briefcase' },
    { code: 'HOUSING', name: 'Housing & Urban Shelter', description: 'Subsidized housing and rural housing grants', icon: 'Home' },
    { code: 'WOMEN_AND_CHILD_WELFARE', name: 'Women & Child Welfare', description: 'Maternity assistance, nutrition, and financial independence', icon: 'Users' },
    { code: 'SENIOR_CITIZENS', name: 'Senior Citizens Support', description: 'Monthly pensions, geriatric care, and welfare', icon: 'HeartHandshake' },
    { code: 'FINANCIAL_ASSISTANCE', name: 'Financial Assistance & Social Security', description: 'Direct cash transfers and unorganized worker aid', icon: 'Coins' },
    { code: 'DISABILITY_SUPPORT', name: 'Disability Support & Inclusion', description: 'Assistive equipment, disability pensions, and therapy', icon: 'Smile' }
  ];

  for (const cat of schemeCategories) {
    await prisma.schemeCategory.upsert({
      where: { code: cat.code },
      update: cat,
      create: cat,
    });
  }
  console.log('✓ Scheme categories seeded');

  // 3. Departments
  const departments = [
    { code: 'CCCD', name: 'Davanagere City Corporation (Mahanagara Palike)', description: 'Civic roads, sanitation, garbage, and local infra', contactEmail: 'commissioner@davanagerecity.mrc.gov.in', contactPhone: '08192-231333' },
    { code: 'PWD', name: 'Public Works Department (PWD Karnataka)', description: 'State highways and major arterial district roads', contactEmail: 'pwd-davanagere@karnataka.gov.in', contactPhone: '08192-250421' },
    { code: 'KUWSDB', name: 'Karnataka Urban Water Supply & Drainage Board', description: 'Drinking water pipelines, drainage, and sewage networks', contactEmail: 'kuwsdb-dvg@karnataka.gov.in', contactPhone: '08192-230911' },
    { code: 'BESCOM_BES', name: 'BESCOM / HESCOM Electricity Division', description: 'Streetlights, power transformers, and electric distribution', contactEmail: 'helpline@hescom.in', contactPhone: '1912' },
    { code: 'HEALTH_DEPT', name: 'District Health & Family Welfare Office', description: 'Public clinics, vector control, and sanitation hygiene', contactEmail: 'dho-davanagere@karnataka.gov.in', contactPhone: '08192-250364' },
    { code: 'POLICE_DEPT', name: 'Davanagere District Police Headquarters', description: 'Traffic, public safety, and grievance redressal', contactEmail: 'sp-davanagere@ksp.gov.in', contactPhone: '08192-272222' }
  ];

  for (const dept of departments) {
    await prisma.department.upsert({
      where: { code: dept.code },
      update: dept,
      create: dept,
    });
  }
  console.log('✓ Departments seeded');

  // 4. Seed Users (Admin, Citizen, Volunteer, NGO)
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('Admin@123', salt);
  const citizenPassword = await bcrypt.hash('Citizen@123', salt);
  const volunteerPassword = await bcrypt.hash('Volunteer@123', salt);
  const ngoPassword = await bcrypt.hash('Ngo@123', salt);

  // Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@janasathi.in' },
    update: {},
    create: {
      email: 'admin@janasathi.in',
      passwordHash: adminPassword,
      name: 'Dr. Anand Rao',
      phone: '+91 98801 12345',
      role: 'ADMIN',
      isVerified: true,
      profile: {
        create: {
          preferredLanguage: 'English',
          district: 'Davanagere',
          city: 'Davanagere',
          address: 'District Administrative Complex, Court Road, Davanagere',
          occupation: 'District Governance Officer',
          gender: 'Male',
          age: 44
        }
      }
    }
  });

  // Citizen User
  const citizen = await prisma.user.upsert({
    where: { email: 'citizen@janasathi.in' },
    update: {},
    create: {
      email: 'citizen@janasathi.in',
      passwordHash: citizenPassword,
      name: 'Ramesh Patil',
      phone: '+91 98450 67890',
      role: 'CITIZEN',
      isVerified: true,
      profile: {
        create: {
          preferredLanguage: 'Kannada',
          district: 'Davanagere',
          city: 'Davanagere',
          address: '#142, 3rd Main, PJ Extension',
          occupation: 'Small Business Owner',
          annualIncome: 180000,
          gender: 'Male',
          age: 36
        }
      }
    }
  });

  // Volunteer User
  const volunteer = await prisma.user.upsert({
    where: { email: 'volunteer@janasathi.in' },
    update: {},
    create: {
      email: 'volunteer@janasathi.in',
      passwordHash: volunteerPassword,
      name: 'Pooja Kulkarni',
      phone: '+91 97401 23456',
      role: 'VOLUNTEER',
      isVerified: true,
      profile: {
        create: {
          preferredLanguage: 'English',
          district: 'Davanagere',
          city: 'Davanagere',
          address: 'MCC A Block, Kuvempu Nagar',
          occupation: 'Software Engineer & Youth Volunteer',
          gender: 'Female',
          age: 27
        }
      },
      volunteerProfile: {
        create: {
          skills: JSON.stringify(['Elderly Care', 'Emergency First Aid', 'Grocery Delivery', 'Digital Literacy', 'Civic Surveying']),
          preferredAreas: JSON.stringify(['PJ Extension', 'MCC A Block', 'MCC B Block', 'Vidyanagar']),
          availability: 'WEEKENDS_AND_EVENINGS'
        }
      }
    }
  });

  // NGO User
  const ngoUser = await prisma.user.upsert({
    where: { email: 'ngo@janasathi.in' },
    update: {},
    create: {
      email: 'ngo@janasathi.in',
      passwordHash: ngoPassword,
      name: 'Suresh Gowda',
      phone: '+91 94480 34567',
      role: 'NGO',
      isVerified: true,
      profile: {
        create: {
          preferredLanguage: 'Kannada',
          district: 'Davanagere',
          city: 'Davanagere',
          address: 'Gandhi Circle, Heritage Road',
          occupation: 'Social Worker',
          gender: 'Male',
          age: 48
        }
      },
      organization: {
        create: {
          organizationName: 'Hasiru Davanagere Welfare Trust',
          registrationNumber: 'KA/DVG/TRUST/2018/00452',
          description: 'Dedicated to community welfare, elderly assistance, clean water accessibility, and green civic development in Davanagere district.',
          serviceAreas: JSON.stringify(['Davanagere City', 'Harihar', 'Channagiri', 'Honnali']),
          contactEmail: 'contact@hasirudavanagere.org',
          contactPhone: '+91 8192 245678',
          website: 'https://hasirudavanagere.org',
          address: 'Opp. Bapuji Central Library, PJ Extension, Davanagere - 577002',
          verificationStatus: 'VERIFIED',
          verificationNotes: 'Verified with Karnataka Registrar of Societies certificates.',
          verifiedAt: new Date()
        }
      }
    }
  });

  console.log('✓ Seed users created (Admin, Citizen, Volunteer, NGO)');

  // 5. Authentic Public Services in Davanagere, Karnataka
  const publicServices = [
    {
      name: 'Chigateri General Hospital (District Hospital)',
      categoryCode: 'HOSPITALS',
      address: 'MCC B Block, Near District Stadium, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4631,
      longitude: 75.9221,
      phone: '08192-230433',
      emergencyPhone: '108',
      openingHours: '24 Hours / 7 Days',
      isVerified: true,
      sourceOfInfo: 'District Health & Family Welfare Department, Government of Karnataka',
      description: 'Major tertiary care government hospital in Central Karnataka with 900+ beds, 24/7 emergency trauma centre, ICU, and maternity ward.'
    },
    {
      name: 'JJM Medical College & Bapuji Hospital',
      categoryCode: 'HOSPITALS',
      address: 'MCC A Block, Kuvempu Road, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4687,
      longitude: 75.9142,
      phone: '08192-231388',
      emergencyPhone: '08192-255555',
      openingHours: '24 Hours / 7 Days',
      isVerified: true,
      sourceOfInfo: 'Bapuji Educational Association Healthcare Directory',
      description: 'Super-specialty charitable teaching hospital offering comprehensive emergency surgery, cardiology, nephrology, and pediatric care.'
    },
    {
      name: 'SS Institute of Medical Sciences & Research Centre',
      categoryCode: 'HOSPITALS',
      address: 'NH-4 Bypass Road, Jnanashankara, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4376,
      longitude: 75.9492,
      phone: '08192-261807',
      emergencyPhone: '08192-261808',
      openingHours: '24 Hours / 7 Days',
      isVerified: true,
      sourceOfInfo: 'Directorate of Medical Education Karnataka',
      description: 'Premier tertiary healthcare institution with advanced oncology, neurosurgery, organ care, and multi-bed emergency resuscitation unit.'
    },
    {
      name: 'Indian Red Cross Society Blood Bank Davanagere',
      categoryCode: 'BLOOD_BANKS',
      address: 'Near Old Bus Stand, Kuvempu Nagar, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4601,
      longitude: 75.9189,
      phone: '08192-254112',
      emergencyPhone: '94481-23999',
      openingHours: '24 Hours / 7 Days',
      isVerified: true,
      sourceOfInfo: 'Karnataka State Blood Transfusion Council (KSBTC)',
      description: 'Certified 24/7 blood component separation centre supplying whole blood, packed RBCs, platelets, and fresh frozen plasma.'
    },
    {
      name: 'Pradhan Mantri Bhartiya Janaushadhi Kendra',
      categoryCode: 'PHARMACIES',
      address: 'Shop 14, Municipal Complex, Gandhi Circle, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4665,
      longitude: 75.9234,
      phone: '08192-241255',
      emergencyPhone: '',
      openingHours: '08:00 AM - 10:00 PM (All days)',
      isVerified: true,
      sourceOfInfo: 'Pharmaceuticals & Medical Devices Bureau of India (PMBI)',
      description: 'Quality generic medicines and essential surgical supplies available at 50% to 90% discount compared to branded drugs.'
    },
    {
      name: 'Davanagere City Central Police Station',
      categoryCode: 'POLICE_STATIONS',
      address: 'PB Road, Old Town, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4651,
      longitude: 75.9287,
      phone: '08192-272244',
      emergencyPhone: '112',
      openingHours: '24 Hours / 7 Days',
      isVerified: true,
      sourceOfInfo: 'Karnataka State Police (KSP) Official Portal',
      description: 'Central law enforcement headquarters with designated Women Helpdesk, Cybercrime cell, and Citizen grievance counter.'
    },
    {
      name: 'Vidyanagar Police Station',
      categoryCode: 'POLICE_STATIONS',
      address: 'Near Bapuji Dental College, Vidyanagar, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4532,
      longitude: 75.9112,
      phone: '08192-220100',
      emergencyPhone: '112',
      openingHours: '24 Hours / 7 Days',
      isVerified: true,
      sourceOfInfo: 'Karnataka State Police (KSP)',
      description: 'Suburban police station covering Vidyanagar, MCC B-Block, and university campus corridors.'
    },
    {
      name: 'Davanagere Main Fire & Emergency Service Station',
      categoryCode: 'FIRE_STATIONS',
      address: 'PB Road, Near Railway Overbridge, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4712,
      longitude: 75.9341,
      phone: '08192-250101',
      emergencyPhone: '101',
      openingHours: '24 Hours / 7 Days',
      isVerified: true,
      sourceOfInfo: 'Karnataka State Fire and Emergency Services (KSFES)',
      description: 'Equipped with rapid response water tenders, chemical foam units, and specialized hydraulic extraction gears for road accidents.'
    },
    {
      name: 'Arogya Sahayavani 108 Ambulance Dispatch Station',
      categoryCode: 'AMBULANCE_SERVICES',
      address: 'Chigateri Hospital Campus, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4629,
      longitude: 75.9228,
      phone: '108',
      emergencyPhone: '102',
      openingHours: '24 Hours / 7 Days',
      isVerified: true,
      sourceOfInfo: 'GVK EMRI & Health Dept Karnataka',
      description: 'Free emergency ambulance fleet with Advanced Life Support (ALS) and Basic Life Support (BLS) teams on active duty.'
    },
    {
      name: 'Davanagere City Corporation (Mahanagara Palike)',
      categoryCode: 'GOVERNMENT_OFFICES',
      address: 'Corporation Building, PJ Extension, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4674,
      longitude: 75.9205,
      phone: '08192-231333',
      emergencyPhone: '08192-231444',
      openingHours: '10:00 AM - 05:30 PM (Mon-Sat, 2nd/4th Sat holiday)',
      isVerified: true,
      sourceOfInfo: 'Directorate of Municipal Administration Karnataka',
      description: 'Civic headquarters for property tax, birth/death registrations, building approvals, water supply connections, and civic grievances.'
    },
    {
      name: 'Mini Vidhana Soudha (Tahsildar & Revenue Office)',
      categoryCode: 'GOVERNMENT_OFFICES',
      address: 'Court Road, Civil Station Area, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4645,
      longitude: 75.9192,
      phone: '08192-250322',
      emergencyPhone: '',
      openingHours: '10:00 AM - 05:30 PM (Mon-Sat)',
      isVerified: true,
      sourceOfInfo: 'Revenue Department, Government of Karnataka',
      description: 'Issuance of caste, income, domicile certificates, land records (Bhoomi), and pension enrollment.'
    },
    {
      name: 'Deendayal Antyodaya Urban Night Shelter',
      categoryCode: 'PUBLIC_SHELTERS',
      address: 'Opp. Davanagere Central Railway Station, Station Road',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4691,
      longitude: 75.9273,
      phone: '08192-251200',
      emergencyPhone: '',
      openingHours: '06:00 PM - 08:00 AM (Bedding & washroom 24/7 for destitute)',
      isVerified: true,
      sourceOfInfo: 'National Urban Livelihoods Mission (NULM) Karnataka',
      description: 'Free, clean, safe night accommodation with clean drinking water, secure lockers, and sanitation for migrant workers and homeless individuals.'
    },
    {
      name: 'District Disability Rehabilitation Centre (DDRC)',
      categoryCode: 'ACCESSIBILITY_FACILITIES',
      address: 'Behind District Court, Anjaneya Badavane, Davanagere',
      district: 'Davanagere',
      city: 'Davanagere',
      latitude: 14.4582,
      longitude: 75.9134,
      phone: '08192-255877',
      emergencyPhone: '',
      openingHours: '09:30 AM - 05:00 PM (Mon-Fri)',
      isVerified: true,
      sourceOfInfo: 'Department for Empowerment of Differently Abled and Senior Citizens Karnataka',
      description: 'Free provision of wheelchairs, prosthetic limbs, hearing aids, UDID card issuance, speech therapy, and physiotherapy rehabilitation.'
    }
  ];

  for (const s of publicServices) {
    const existing = await prisma.publicService.findFirst({ where: { name: s.name } });
    if (!existing) {
      await prisma.publicService.create({ data: s });
    }
  }
  console.log('✓ Authentic public services seeded');

  // 6. Real Karnataka / National Government Welfare Schemes
  const governmentSchemes = [
    {
      name: 'Gruha Lakshmi Scheme',
      shortDescription: '₹2,000 monthly direct financial assistance to woman head of the family.',
      detailedDescription: 'Flagship initiative by the Government of Karnataka to empower women heading households. Eligible women receive ₹2,000 every month directly deposited into their Aadhaar-seeded bank accounts through DBT.',
      state: 'Karnataka',
      categoryCode: 'WOMEN_AND_CHILD_WELFARE',
      eligibilityCriteria: JSON.stringify([
        'Must be a permanent resident of Karnataka.',
        'Must be recognized as the woman head of household in Antyodaya, BPL, or APL ration cards.',
        'Only one woman per family is eligible.',
        'Neither the woman nor her spouse should be income tax or GST payers.'
      ]),
      benefits: JSON.stringify([
        '₹2,000 monthly direct benefit transfer (DBT).',
        'Direct financial independence and nutritional security for household.'
      ]),
      requiredDocuments: JSON.stringify([
        'Aadhaar card of woman head and husband.',
        'Ration card (APL / BPL / Antyodaya).',
        'Aadhaar-linked bank account passbook.',
        'Registered mobile number.'
      ]),
      applicationProcess: JSON.stringify([
        'Visit nearest Karnataka One, Grama One, or Bapuji Seva Kendra.',
        'Submit Aadhaar and Ration Card for biometric verification.',
        'No application fee is charged.',
        'Track approval status online through Seva Sindhu portal.'
      ]),
      officialWebsite: 'https://sevasindhugs.karnataka.gov.in',
      lastVerifiedDate: '2025-01-15',
      isActive: true,
      targetGroup: 'Women Heads of Families',
      incomeLimit: 0,
      minAge: 18,
      maxAge: 100
    },
    {
      name: 'Yuva Nidhi Scheme',
      shortDescription: 'Unemployment financial aid of ₹3,000/month for degree holders and ₹1,500/month for diploma holders.',
      detailedDescription: 'Provides economic support to educated unemployed youth in Karnataka who completed their graduation or diploma and are actively seeking employment opportunities.',
      state: 'Karnataka',
      categoryCode: 'EMPLOYMENT',
      eligibilityCriteria: JSON.stringify([
        'Must have passed degree or diploma from recognized Karnataka institutions.',
        'Must have been unemployed for at least 6 months after graduation.',
        'Must not be enrolled in higher education or receiving other government stipends.',
        'Domicile certificate of Karnataka required (minimum 6 years study in Karnataka).'
      ]),
      benefits: JSON.stringify([
        '₹3,000 per month for degree holders for up to 2 years or until employed.',
        '₹1,500 per month for diploma holders for up to 2 years or until employed.',
        'Skill development and job placement fair access.'
      ]),
      requiredDocuments: JSON.stringify([
        'Degree / Diploma passing certificate and marks cards.',
        'Aadhaar card with Karnataka address.',
        'Bank account details seeded with Aadhaar.',
        'Unemployment declaration self-attested form.'
      ]),
      applicationProcess: JSON.stringify([
        'Register on Seva Sindhu Yuva Nidhi portal.',
        'Enter university registration number to fetch digital degree credentials.',
        'Verify bank account via NPCI Aadhaar seeding check.',
        'Receive monthly disbursement via DBT.'
      ]),
      officialWebsite: 'https://sevasindhu.karnataka.gov.in',
      lastVerifiedDate: '2025-01-20',
      isActive: true,
      targetGroup: 'Unemployed Graduates & Diploma Holders',
      incomeLimit: 0,
      minAge: 18,
      maxAge: 35
    },
    {
      name: 'Gruha Jyothi Scheme',
      shortDescription: 'Free electricity up to 200 units per month for domestic households in Karnataka.',
      detailedDescription: 'Zero electricity bill for domestic households whose monthly average consumption is under 200 units, aimed at providing relief from rising living expenses.',
      state: 'Karnataka',
      categoryCode: 'FINANCIAL_ASSISTANCE',
      eligibilityCriteria: JSON.stringify([
        'Applicable to all domestic electricity consumers in Karnataka.',
        'Covers tenants as well as owner-occupied houses.',
        'Average annual consumption must be within 200 units.'
      ]),
      benefits: JSON.stringify([
        '100% subsidy on electricity charges up to entitled average limit + 10% buffer.',
        'Zero bills for households consuming within their entitled quota.'
      ]),
      requiredDocuments: JSON.stringify([
        'Electricity Consumer Account ID (Account ID on Bescom/Hescom bill).',
        'Aadhaar card of consumer or tenant.',
        'Rental agreement or voter ID (for tenants).'
      ]),
      applicationProcess: JSON.stringify([
        'Apply online on Seva Sindhu or visit Grama One / Karnataka One centre.',
        'Link Consumer ID with Aadhaar number.',
        'Subsidized calculation starts from subsequent billing cycle.'
      ]),
      officialWebsite: 'https://sevasindhugs.karnataka.gov.in',
      lastVerifiedDate: '2025-01-10',
      isActive: true,
      targetGroup: 'Domestic Household Consumers',
      incomeLimit: 0,
      minAge: 18,
      maxAge: 100
    },
    {
      name: 'Ayushman Bharat - Arogya Karnataka (AB-ArK)',
      shortDescription: 'Cashless health cover up to ₹5,00,000 per family per year for secondary and tertiary care.',
      detailedDescription: 'Integrated health scheme providing universal health coverage. BPL families receive up to ₹5 Lakhs cashless treatment per year, while APL families receive 30% co-payment support at empanelled government and private hospitals.',
      state: 'Karnataka',
      categoryCode: 'HEALTHCARE',
      eligibilityCriteria: JSON.stringify([
        'BPL and Antyodaya ration card holders receive full cashless coverage.',
        'General (APL) category residents receive co-payment benefits up to 30%.',
        'Patient must obtain referral from government hospital unless in emergency.'
      ]),
      benefits: JSON.stringify([
        'Up to ₹5,00,000 cashless medical and surgical treatment per family per year.',
        'Covers 1,650+ complex procedures including cardiac, oncology, and neurosurgery.'
      ]),
      requiredDocuments: JSON.stringify([
        'Aadhaar card.',
        'BPL / APL Ration card.',
        'Referral letter from District General Hospital (except for critical emergencies).'
      ]),
      applicationProcess: JSON.stringify([
        'Present Aadhaar and Ration Card at the Arogya Mitra Helpdesk in any empanelled hospital (e.g. Chigateri or JJM Medical College).',
        'Instant biometric verification generates the pre-authorization token.'
      ]),
      officialWebsite: 'https://arogya.karnataka.gov.in',
      lastVerifiedDate: '2025-02-01',
      isActive: true,
      targetGroup: 'All Residents of Karnataka',
      incomeLimit: 0,
      minAge: 0,
      maxAge: 100
    },
    {
      name: 'Raitha Siri & Krishi Samman Karnataka',
      shortDescription: 'Direct financial incentive of ₹10,000 per hectare for millet and crop cultivation.',
      detailedDescription: 'Promotes sustainable agriculture and millet production among small and marginal farmers across Karnataka by providing direct input subsidies credited to farmer FID accounts.',
      state: 'Karnataka',
      categoryCode: 'AGRICULTURE',
      eligibilityCriteria: JSON.stringify([
        'Must be a farmer owning agricultural land in Karnataka registered in FRUITS portal.',
        'Cultivates millets (Ragi, Jowar, Bajra, Foxtail) or certified rainfed crops.'
      ]),
      benefits: JSON.stringify([
        '₹10,000 per hectare direct cash transfer.',
        'Subsidized seeds and drip irrigation kits.'
      ]),
      requiredDocuments: JSON.stringify([
        'FRUITS Farmer ID (FID).',
        'Pahani / RTC land record.',
        'Aadhaar card.',
        'Aadhaar-seeded bank account.'
      ]),
      applicationProcess: JSON.stringify([
        'Register land details on FRUITS portal (fruits.karnataka.gov.in) through Raitha Samparka Kendra.',
        'Agriculture officer verifies crop survey.',
        'Grant is disbursed directly through Aadhaar DBT.'
      ]),
      officialWebsite: 'https://fruits.karnataka.gov.in',
      lastVerifiedDate: '2025-01-18',
      isActive: true,
      targetGroup: 'Small and Marginal Farmers',
      incomeLimit: 0,
      minAge: 18,
      maxAge: 90
    },
    {
      name: 'Vidyasiri (Food & Accommodation) Scholarship',
      shortDescription: '₹1,500 monthly stipend for post-matric SC, ST, OBC, and minority students.',
      detailedDescription: 'Assists deserving college students from rural areas pursuing higher studies who did not get admission into government hostels, providing monthly boarding allowance.',
      state: 'Karnataka',
      categoryCode: 'SCHOLARSHIPS',
      eligibilityCriteria: JSON.stringify([
        'Must belong to SC, ST, Category-1, 2A, 2B, 3A, or 3B.',
        'Family annual income must be within ₹2.5 Lakhs (SC/ST) or ₹1 Lakh (OBC).',
        'Student residence must be at least 5 km away from college.',
        'Must have at least 75% attendance in previous academic year.'
      ]),
      benefits: JSON.stringify([
        '₹1,500 per month boarding and meal stipend for 10 months in an academic year.',
        'Tuition fee reimbursement.'
      ]),
      requiredDocuments: JSON.stringify([
        'Caste and Income Certificate (RD number).',
        'College admission fee receipt and Bonafide certificate.',
        'SSLC / 10th Marks card.',
        'Bank passbook linked with Aadhaar.'
      ]),
      applicationProcess: JSON.stringify([
        'Apply online on State Scholarship Portal (SSP Karnataka).',
        'Upload RD numbers of caste and income certificates.',
        'College principal e-attests the application online.'
      ]),
      officialWebsite: 'https://ssp.postmatric.karnataka.gov.in',
      lastVerifiedDate: '2025-01-22',
      isActive: true,
      targetGroup: 'Post-Matric College Students',
      incomeLimit: 250000,
      minAge: 16,
      maxAge: 30
    },
    {
      name: 'Sandhya Suraksha Social Pension Scheme',
      shortDescription: 'Monthly social security pension of ₹1,200 for senior citizens aged 65 and above.',
      detailedDescription: 'Provides monthly pension support to destitute and elderly persons from unorganized sectors who have no dependable financial means.',
      state: 'Karnataka',
      categoryCode: 'SENIOR_CITIZENS',
      eligibilityCriteria: JSON.stringify([
        'Must be 65 years of age or older.',
        'Must be a resident of Karnataka for at least 3 years.',
        'Total annual income of applicant and spouse must not exceed ₹20,000.',
        'Must not be in receipt of any other government pension.'
      ]),
      benefits: JSON.stringify([
        'Monthly pension of ₹1,200 credited directly to bank/post office account.',
        'Free bus pass concessions and medical checkup priorities.'
      ]),
      requiredDocuments: JSON.stringify([
        'Age proof (Voter ID, School certificate, or medical age certificate).',
        'Income certificate issued by Revenue Department (Tahsildar).',
        'Domicile proof (minimum 3 years stay).',
        'Aadhaar card and bank account details.'
      ]),
      applicationProcess: JSON.stringify([
        'Apply at nearest Atalji Janasnehi Kendra (Nemmadi Kendra) or Nadakacheri.',
        'Revenue inspector conducts field verification.',
        'Tahsildar sanctions the pension order within 30 days.'
      ]),
      officialWebsite: 'https://nadakacheri.karnataka.gov.in',
      lastVerifiedDate: '2025-01-12',
      isActive: true,
      targetGroup: 'Senior Citizens (65+ years)',
      incomeLimit: 20000,
      minAge: 65,
      maxAge: 110
    },
    {
      name: 'Karnataka Disability Maintenance Allowance',
      shortDescription: 'Monthly maintenance pension of up to ₹2,000 for persons with benchmark disabilities.',
      detailedDescription: 'Financial inclusion and dignity scheme for persons with disabilities (PwDs) having 40% or more disability, ensuring basic independence and caregiving assistance.',
      state: 'Karnataka',
      categoryCode: 'DISABILITY_SUPPORT',
      eligibilityCriteria: JSON.stringify([
        'Persons having 40% to 75% disability receive ₹1,200/month.',
        'Persons with severe disability (75% and above) receive ₹2,000/month.',
        'Annual family income must not exceed ₹32,000 in rural or ₹50,000 in urban areas.'
      ]),
      benefits: JSON.stringify([
        'Monthly pension of ₹1,200 or ₹2,000 via DBT.',
        'Free assistive mobility aids and KSRTC bus pass concession.'
      ]),
      requiredDocuments: JSON.stringify([
        'UDID (Unique Disability ID) card or Medical Board disability certificate.',
        'Income certificate.',
        'Aadhaar card and residential proof.',
        'Bank account details.'
      ]),
      applicationProcess: JSON.stringify([
        'Submit application at Tahsildar office or District Disability Welfare Officer (DDRC).',
        'Medical board validates disability percentage.',
        'Direct monthly disbursement into bank account.'
      ]),
      officialWebsite: 'https://welfareofdisabled.karnataka.gov.in',
      lastVerifiedDate: '2025-01-14',
      isActive: true,
      targetGroup: 'Persons with Disabilities (PwDs)',
      incomeLimit: 50000,
      minAge: 0,
      maxAge: 100
    }
  ];

  for (const s of governmentSchemes) {
    const existing = await prisma.governmentScheme.findFirst({ where: { name: s.name } });
    if (!existing) {
      await prisma.governmentScheme.create({ data: s });
    }
  }
  console.log('✓ Authentic Karnataka government schemes seeded');

  // 7. Seed Sample Civic Complaints
  const sampleComplaints = [
    {
      trackingId: 'JNS-2025-00101',
      title: 'Deep hazardous pothole on PJ Extension 2nd Main Road',
      category: 'POTHOLES',
      description: 'A deep pothole has formed right in front of the post office on 2nd Main, PJ Extension. Two two-wheeler riders skidded yesterday evening. Needs urgent patch work.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      district: 'Davanagere',
      city: 'Davanagere',
      locality: 'PJ Extension, Near Post Office',
      latitude: 14.4668,
      longitude: 75.9212,
      userId: citizen.id,
      departmentId: (await prisma.department.findUnique({ where: { code: 'CCCD' } }))?.id,
      resolutionNotes: 'Inspection completed by Municipal Ward Engineer. Cold-mix asphalt patching team scheduled for tomorrow morning.',
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=600&q=80', caption: 'Pothole near post office' }
        ]
      },
      updates: {
        create: [
          { status: 'SUBMITTED', notes: 'Complaint submitted by citizen.', updatedBy: 'System' },
          { status: 'UNDER_REVIEW', notes: 'Grievance reviewed by Citizen Redressal Officer.', updatedBy: 'Admin' },
          { status: 'ASSIGNED', notes: 'Assigned to Davanagere City Corporation Ward 14 Engineering Unit.', updatedBy: 'Admin' },
          { status: 'IN_PROGRESS', notes: 'Ward engineer inspected site; repair crew assigned.', updatedBy: 'Admin' }
        ]
      }
    },
    {
      trackingId: 'JNS-2025-00102',
      title: 'Streetlight cluster failure in Vidyanagar 4th Cross',
      category: 'STREETLIGHT_FAILURE',
      description: 'Four consecutive LED streetlights have been dark for the past 4 nights. Road is completely pitch dark causing safety concerns for women and seniors.',
      status: 'ASSIGNED',
      priority: 'MEDIUM',
      district: 'Davanagere',
      city: 'Davanagere',
      locality: 'Vidyanagar 4th Cross',
      latitude: 14.4541,
      longitude: 75.9125,
      userId: citizen.id,
      departmentId: (await prisma.department.findUnique({ where: { code: 'BESCOM_BES' } }))?.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=600&q=80', caption: 'Dark streetlights at night' }
        ]
      },
      updates: {
        create: [
          { status: 'SUBMITTED', notes: 'Complaint logged.', updatedBy: 'System' },
          { status: 'ASSIGNED', notes: 'Forwarded to HESCOM Streetlight Maintenance Team.', updatedBy: 'Admin' }
        ]
      }
    },
    {
      trackingId: 'JNS-2025-00103',
      title: 'Overflowing garbage bin and open waste near MCC B-Block Market',
      category: 'GARBAGE',
      description: 'Commercial vegetable waste has piled up outside the secondary collection bin near MCC B-Block market. Stray cattle and foul odor are creating severe health hazards.',
      status: 'RESOLVED',
      priority: 'HIGH',
      district: 'Davanagere',
      city: 'Davanagere',
      locality: 'MCC B-Block Vegetable Market',
      latitude: 14.4642,
      longitude: 75.9231,
      userId: citizen.id,
      departmentId: (await prisma.department.findUnique({ where: { code: 'CCCD' } }))?.id,
      resolutionNotes: 'Solid waste management tipper cleared the area. Disinfectant lime powder sprayed. Additional secondary bin installed.',
      resolvedAt: new Date(Date.now() - 86400000 * 2),
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=600&q=80', caption: 'Cleared garbage spot' }
        ]
      },
      updates: {
        create: [
          { status: 'SUBMITTED', notes: 'Complaint reported.', updatedBy: 'System' },
          { status: 'IN_PROGRESS', notes: 'Sanitation squad deployed.', updatedBy: 'Admin' },
          { status: 'RESOLVED', notes: 'Waste cleared and sanitized.', updatedBy: 'Admin' }
        ]
      }
    }
  ];

  for (const c of sampleComplaints) {
    const existing = await prisma.complaint.findUnique({ where: { trackingId: c.trackingId } });
    if (!existing) {
      await prisma.complaint.create({ data: c });
    }
  }
  console.log('✓ Sample civic complaints seeded');

  // 8. Seed Sample Community Assistance Requests
  const sampleRequests = [
    {
      trackingCode: 'REQ-DVG-2025-01',
      title: 'Weekly essential medicines delivery for senior citizen with mobility restriction',
      assistanceType: 'ELDERLY_SUPPORT',
      description: '74-year-old retired school teacher living alone requires assistance picking up monthly cardiac and BP prescriptions from District Jan Aushadhi Kendra.',
      urgency: 'HIGH',
      status: 'ASSIGNED',
      district: 'Davanagere',
      city: 'Davanagere',
      approximateArea: 'Near Kuvempu Nagar Park, Davanagere',
      citizenId: citizen.id
    },
    {
      trackingCode: 'REQ-DVG-2025-02',
      title: 'Grocery kit assistance for flood-affected daily wage family',
      assistanceType: 'GROCERIES',
      description: 'Family of 4 with daily wage workers temporarily out of work requires basic ration kit (rice, dal, cooking oil).',
      urgency: 'MEDIUM',
      status: 'ACCEPTED',
      district: 'Davanagere',
      city: 'Davanagere',
      approximateArea: 'Near Old Bus Stand Ward, Davanagere',
      citizenId: citizen.id,
      assignedNgoId: (await prisma.organization.findFirst({ where: { organizationName: 'Hasiru Davanagere Welfare Trust' } }))?.id
    }
  ];

  for (const r of sampleRequests) {
    const existing = await prisma.assistanceRequest.findUnique({ where: { trackingCode: r.trackingCode } });
    if (!existing) {
      await prisma.assistanceRequest.create({ data: r });
    }
  }
  console.log('✓ Community assistance requests seeded');

  // 9. Seed Sample Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: citizen.id,
        title: 'Complaint Update: JNS-2025-00101',
        message: 'Your complaint regarding pothole on PJ Extension 2nd Main Road has been updated to IN_PROGRESS. Repair team assigned.',
        type: 'COMPLAINT',
        link: '/complaints/JNS-2025-00101',
        isRead: false
      },
      {
        userId: citizen.id,
        title: 'New Scheme Matched: Gruha Lakshmi',
        message: 'Based on your profile, you may be eligible to apply for Gruha Lakshmi Scheme. Check requirements now.',
        type: 'SCHEME',
        link: '/schemes',
        isRead: false
      }
    ]
  });
  console.log('✓ Notifications seeded');

  console.log('🎉 JANASATHI Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
