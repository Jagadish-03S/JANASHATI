import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../utils/prisma';
import { signToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AuthenticatedRequest } from '../middleware/auth';
import {
  registerCitizenSchema,
  registerVolunteerSchema,
  registerNgoSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../validators/auth.validator';

export const registerCitizen = async (req: Request, res: Response): Promise<void> => {
  const data = registerCitizenSchema.parse(req.body);

  const existingUser = await prisma.user.findUnique({ where: { email: data.email.toLowerCase().trim() } });
  if (existingUser) {
    res.status(400).json({ success: false, message: 'Email already registered.' });
    return;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(data.password, salt);

  const user = await prisma.user.create({
    data: {
      email: data.email.toLowerCase().trim(),
      name: data.name.trim(),
      phone: data.phone.trim(),
      passwordHash,
      role: 'CITIZEN' as any,
      isVerified: true,
      profile: {
        create: {
          preferredLanguage: data.preferredLanguage,
          district: data.district,
          city: data.city,
          address: data.address,
        },
      },
    },
    include: { profile: true },
  });

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });
  const refreshToken = signRefreshToken({ userId: user.id });

  res.status(201).json({
    success: true,
    message: 'Citizen registration successful',
    token,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profile: user.profile,
    },
  });
};

export const registerVolunteer = async (req: Request, res: Response): Promise<void> => {
  const data = registerVolunteerSchema.parse(req.body);

  const existingUser = await prisma.user.findUnique({ where: { email: data.email.toLowerCase().trim() } });
  if (existingUser) {
    res.status(400).json({ success: false, message: 'Email already registered.' });
    return;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(data.password, salt);

  const user = await prisma.user.create({
    data: {
      email: data.email.toLowerCase().trim(),
      name: data.name.trim(),
      phone: data.phone.trim(),
      passwordHash,
      role: 'VOLUNTEER' as any,
      isVerified: true,
      profile: {
        create: {
          preferredLanguage: data.preferredLanguage,
          district: data.district,
          city: data.city,
          address: data.address,
        },
      },
      volunteerProfile: {
        create: {
          skills: JSON.stringify(data.skills),
          preferredAreas: JSON.stringify(data.preferredAreas),
          availability: data.availability,
        },
      },
    },
    include: { profile: true, volunteerProfile: true },
  });

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });
  const refreshToken = signRefreshToken({ userId: user.id });

  res.status(201).json({
    success: true,
    message: 'Volunteer registered successfully',
    token,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profile: user.profile,
      volunteerProfile: user.volunteerProfile,
    },
  });
};

export const registerNGO = async (req: Request, res: Response): Promise<void> => {
  const data = registerNgoSchema.parse(req.body);

  const existingUser = await prisma.user.findUnique({ where: { email: data.email.toLowerCase().trim() } });
  if (existingUser) {
    res.status(400).json({ success: false, message: 'Email already registered.' });
    return;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(data.password, salt);

  const user = await prisma.user.create({
    data: {
      email: data.email.toLowerCase().trim(),
      name: data.name.trim(),
      phone: data.phone.trim(),
      passwordHash,
      role: 'NGO' as any,
      isVerified: false, // NGOs require admin verification
      profile: {
        create: {
          preferredLanguage: data.preferredLanguage,
          district: data.district,
          city: data.city,
          address: data.address,
        },
      },
      organization: {
        create: {
          organizationName: data.organizationName.trim(),
          registrationNumber: data.registrationNumber.trim(),
          description: data.description.trim(),
          serviceAreas: JSON.stringify(data.serviceAreas),
          contactEmail: data.contactEmail.toLowerCase().trim(),
          contactPhone: data.contactPhone.trim(),
          website: data.website,
          address: data.address.trim(),
          verificationStatus: 'PENDING' as any,
        },
      },
    },
    include: { profile: true, organization: true },
  });

  // Notify admins of new NGO verification pending
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'NGO_REGISTERED_PENDING_VERIFICATION',
      entityType: 'ORGANIZATION',
      entityId: user.organization?.id,
      details: `NGO ${data.organizationName} registered, awaiting official verification.`,
    },
  });

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });
  const refreshToken = signRefreshToken({ userId: user.id });

  res.status(201).json({
    success: true,
    message: 'NGO registration submitted successfully. Your verification is under review by authorities.',
    token,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      organization: user.organization,
    },
  });
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    include: {
      profile: true,
      organization: true,
      volunteerProfile: true,
    },
  });

  if (!user) {
    res.status(401).json({ success: false, message: 'Invalid email or password.' });
    return;
  }

  // Informative check for suspended accounts
  if (!user.isActive) {
    res.status(403).json({
      success: false,
      message: 'Account has been deactivated. Please contact municipal administrators.',
    });
    return;
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    res.status(401).json({ success: false, message: 'Invalid email or password.' });
    return;
  }

  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });
  const refreshToken = signRefreshToken({ userId: user.id });

  res.json({
    success: true,
    message: 'Login successful',
    token,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isVerified: user.isVerified,
      profile: user.profile,
      organization: user.organization,
      volunteerProfile: user.volunteerProfile,
    },
  });
};

export const refreshTokenHandler = async (req: Request, res: Response): Promise<void> => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    res.status(400).json({ success: false, message: 'Refresh token is required.' });
    return;
  }

  try {
    const decoded = verifyRefreshToken(refreshToken);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, role: true, name: true, isActive: true },
    });

    if (!user) {
      res.status(401).json({ success: false, message: 'User not found.' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ success: false, message: 'Account is deactivated.' });
      return;
    }

    const newToken = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    res.json({ success: true, token: newToken });
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired refresh token.' });
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  const { email } = forgotPasswordSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });

  if (!user) {
    // Return friendly success response to prevent email enumeration
    res.json({
      success: true,
      message: 'If an account exists with this email, a password reset instruction has been generated.',
    });
    return;
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken, resetTokenExpiry },
  });

  res.json({
    success: true,
    message: 'Password reset token generated. In a live environment this is emailed securely.',
    resetToken,
  });
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  const { token, newPassword } = resetPasswordSchema.parse(req.body);

  const user = await prisma.user.findFirst({
    where: {
      resetToken: token,
      resetTokenExpiry: { gt: new Date() },
    },
  });

  if (!user) {
    res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    return;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(newPassword, salt);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetToken: null,
      resetTokenExpiry: null,
    },
  });

  res.json({ success: true, message: 'Password reset successful. You may now log in with your new password.' });
};

export const getProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    include: {
      profile: true,
      organization: true,
      volunteerProfile: true,
    },
  });

  if (!user) {
    res.status(404).json({ success: false, message: 'User not found' });
    return;
  }

  res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isVerified: user.isVerified,
      profile: user.profile,
      organization: user.organization,
      volunteerProfile: user.volunteerProfile,
      createdAt: user.createdAt,
    },
  });
};

export const updateProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  const data = updateProfileSchema.parse(req.body);

  if (data.name || data.phone) {
    await prisma.user.update({
      where: { id: req.user.userId },
      data: {
        ...(data.name && { name: data.name.trim() }),
        ...(data.phone && { phone: data.phone.trim() }),
      },
    });
  }

  const updatedProfile = await prisma.userProfile.upsert({
    where: { userId: req.user.userId },
    update: {
      ...(data.preferredLanguage && { preferredLanguage: data.preferredLanguage }),
      ...(data.district && { district: data.district }),
      ...(data.city && { city: data.city }),
      ...(data.address !== undefined && { address: data.address }),
      ...(data.occupation !== undefined && { occupation: data.occupation }),
      ...(data.annualIncome !== undefined && { annualIncome: data.annualIncome }),
      ...(data.gender !== undefined && { gender: data.gender }),
      ...(data.age !== undefined && { age: data.age }),
    },
    create: {
      userId: req.user.userId,
      preferredLanguage: data.preferredLanguage || 'English',
      district: data.district || 'Davanagere',
      city: data.city || 'Davanagere',
      address: data.address,
      occupation: data.occupation,
      annualIncome: data.annualIncome,
      gender: data.gender,
      age: data.age,
    },
  });

  res.json({
    success: true,
    message: 'Profile updated successfully',
    profile: updatedProfile,
  });
};
