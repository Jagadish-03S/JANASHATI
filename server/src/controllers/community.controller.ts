import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { createAssistanceRequestSchema, assignAssistanceSchema } from '../validators/assistance.validator';

export const createAssistanceRequest = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return;
  }

  const data = createAssistanceRequestSchema.parse(req.body);

  // Collision-resistant tracking code generation
  const currentYear = new Date().getFullYear();
  let trackingCode = '';
  let isUnique = false;
  let attempts = 0;

  while (!isUnique && attempts < 10) {
    attempts++;
    const count = await prisma.assistanceRequest.count();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const candidate = `REQ-DVG-${currentYear}-${(count + attempts).toString().padStart(4, '0')}-${randomSuffix}`;
    const exists = await prisma.assistanceRequest.findUnique({ where: { trackingCode: candidate } });
    if (!exists) {
      trackingCode = candidate;
      isUnique = true;
    }
  }

  if (!trackingCode) {
    trackingCode = `REQ-DVG-${currentYear}-${Date.now()}`;
  }

  const request = await prisma.assistanceRequest.create({
    data: {
      trackingCode,
      title: data.title,
      assistanceType: data.assistanceType,
      description: data.description,
      urgency: data.urgency,
      status: 'REQUESTED' as any,
      district: data.district,
      city: data.city,
      approximateArea: data.approximateArea,
      citizenId: req.user.userId,
    },
    include: {
      citizen: {
        select: { name: true, phone: true },
      },
    },
  });

  // Notify verified NGOs in the district via AuditLog
  await prisma.auditLog.create({
    data: {
      userId: req.user.userId,
      action: 'COMMUNITY_ASSISTANCE_REQUESTED',
      entityType: 'ASSISTANCE_REQUEST',
      entityId: request.id,
      details: `New community aid requested: ${data.title} (${data.assistanceType})`,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Assistance request posted successfully. Local NGOs and verified volunteers have been notified.',
    request,
  });
};

export const getAssistanceRequests = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { type, status, district, myOnly } = req.query as { [key: string]: string };

  const whereClause: any = {};

  if (type && type !== 'ALL') {
    whereClause.assistanceType = type;
  }

  if (status && status !== 'ALL') {
    whereClause.status = status;
  }

  if (district && district !== 'ALL') {
    whereClause.district = { contains: district };
  }

  if (myOnly === 'true' && req.user) {
    if (req.user.role === 'CITIZEN') {
      whereClause.citizenId = req.user.userId;
    } else if (req.user.role === 'NGO') {
      const org = await prisma.organization.findUnique({ where: { userId: req.user.userId } });
      if (org) {
        whereClause.assignedNgoId = org.id;
      }
    }
  }

  const requests = await prisma.assistanceRequest.findMany({
    where: whereClause,
    include: {
      citizen: { select: { id: true, name: true, phone: true } },
      assignedNgo: { select: { id: true, organizationName: true, contactPhone: true } },
      assignments: {
        include: {
          volunteerProfile: {
            include: {
              user: { select: { id: true, name: true, phone: true } },
            },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Privacy protection: Obfuscate citizen contact unless authorized volunteer or NGO assigned
  const sanitized = requests.map((r) => {
    const isCitizen = req.user && req.user.userId === r.citizenId;
    const isElevated = req.user && ['ADMIN', 'NGO'].includes(req.user.role);
    const isAssignedVolunteer =
      req.user && r.assignments.some((a) => a.volunteerProfile.user.id === req.user?.userId);

    const canViewFull = isCitizen || isElevated || isAssignedVolunteer;

    return {
      ...r,
      citizen: {
        name: canViewFull ? r.citizen.name : `${r.citizen.name.charAt(0)}*** (Citizen)`,
        phone: canViewFull ? r.citizen.phone : 'Protected for citizen privacy',
      },
    };
  });

  res.json({
    success: true,
    count: sanitized.length,
    requests: sanitized,
  });
};

export const getAssistanceRequestById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;

  const request = await prisma.assistanceRequest.findFirst({
    where: {
      OR: [{ id }, { trackingCode: id }],
    },
    include: {
      citizen: { select: { id: true, name: true, phone: true } },
      assignedNgo: { select: { id: true, organizationName: true, contactPhone: true, contactEmail: true } },
      assignments: {
        include: {
          volunteerProfile: {
            include: { user: { select: { id: true, name: true, phone: true } } },
          },
        },
      },
    },
  });

  if (!request) {
    res.status(404).json({ success: false, message: 'Assistance request not found.' });
    return;
  }

  const isCitizen = req.user && req.user.userId === request.citizenId;
  const isElevated = req.user && ['ADMIN', 'NGO'].includes(req.user.role);
  const isAssignedVolunteer =
    req.user && request.assignments.some((a) => a.volunteerProfile.user.id === req.user?.userId);

  const canViewFull = isCitizen || isElevated || isAssignedVolunteer;

  const sanitized = {
    ...request,
    citizen: {
      name: canViewFull ? request.citizen.name : `${request.citizen.name.charAt(0)}***`,
      phone: canViewFull ? request.citizen.phone : 'Protected for citizen privacy',
    },
  };

  res.json({ success: true, request: sanitized });
};

/**
 * Volunteer accepts or self-assigns to an assistance request
 */
export const volunteerAcceptRequest = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user || req.user.role !== 'VOLUNTEER') {
    res.status(403).json({ success: false, message: 'Only registered volunteers can accept assistance requests.' });
    return;
  }

  const { id } = req.params;
  const { notes } = req.body;

  const volunteerProfile = await prisma.volunteerProfile.findUnique({
    where: { userId: req.user.userId },
  });

  if (!volunteerProfile) {
    res.status(400).json({ success: false, message: 'Volunteer profile not found.' });
    return;
  }

  const request = await prisma.assistanceRequest.findFirst({
    where: { OR: [{ id }, { trackingCode: id }] },
    include: { assignments: true },
  });

  if (!request) {
    res.status(404).json({ success: false, message: 'Assistance request not found.' });
    return;
  }

  // Business Rule: A volunteer cannot accept their own request
  if (request.citizenId === req.user.userId) {
    res.status(400).json({
      success: false,
      message: 'You cannot accept your own assistance request as a volunteer.',
    });
    return;
  }

  // Business Rule: Cannot accept already finished/cancelled requests
  if (request.status === 'COMPLETED' || request.status === 'CANCELLED') {
    res.status(400).json({
      success: false,
      message: `Cannot accept this request because it is already ${request.status.toLowerCase()}.`,
    });
    return;
  }

  // Business Rule: Prevent duplicate assignment by the same volunteer
  const alreadyAssigned = request.assignments.some(
    (a) => a.volunteerProfileId === volunteerProfile.id
  );
  if (alreadyAssigned) {
    res.status(400).json({
      success: false,
      message: 'You have already accepted and been assigned to this assistance request.',
    });
    return;
  }

  // Create assignment and advance request status to ASSIGNED
  const assignment = await prisma.assistanceAssignment.create({
    data: {
      requestId: request.id,
      volunteerProfileId: volunteerProfile.id,
      status: 'ASSIGNED',
      notes: notes || 'Volunteer accepted the assistance assignment.',
    },
  });

  await prisma.assistanceRequest.update({
    where: { id: request.id },
    data: { status: 'ASSIGNED' as any },
  });

  // Notify the citizen
  await prisma.notification.create({
    data: {
      userId: request.citizenId,
      title: 'Volunteer Assigned to Your Request',
      message: `${req.user.name} has volunteered to assist with "${request.title}". You can coordinate now.`,
      type: 'ASSISTANCE',
      link: `/community/requests/${request.id}`,
    },
  });

  res.json({
    success: true,
    message: 'Thank you! You have been assigned to this assistance request.',
    assignment,
  });
};

/**
 * Mark assistance request as completed (Creator Citizen, Assigned Volunteer, Assigned NGO, or Admin)
 */
export const completeAssistanceRequest = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  const { id } = req.params;

  const request = await prisma.assistanceRequest.findFirst({
    where: { OR: [{ id }, { trackingCode: id }] },
    include: {
      assignments: {
        include: { volunteerProfile: true },
      },
      assignedNgo: true,
    },
  });

  if (!request) {
    res.status(404).json({ success: false, message: 'Assistance request not found.' });
    return;
  }

  // Authorization check: Only request creator, assigned volunteer, assigned NGO, or Admin can complete
  const isCreator = req.user.userId === request.citizenId;
  const isAdmin = req.user.role === 'ADMIN';
  const isAssignedVolunteer = request.assignments.some(
    (a) => a.volunteerProfile.userId === req.user?.userId
  );
  const isAssignedNgo = request.assignedNgo && request.assignedNgo.userId === req.user.userId;

  if (!isCreator && !isAdmin && !isAssignedVolunteer && !isAssignedNgo) {
    res.status(403).json({
      success: false,
      message: 'Forbidden. Only the request creator, assigned volunteer, assigned NGO, or administrator can mark this request completed.',
    });
    return;
  }

  if (request.status === 'COMPLETED') {
    res.status(400).json({ success: false, message: 'This assistance request is already marked as completed.' });
    return;
  }

  await prisma.assistanceRequest.update({
    where: { id: request.id },
    data: { status: 'COMPLETED' as any },
  });

  // Update assignment status
  await prisma.assistanceAssignment.updateMany({
    where: { requestId: request.id },
    data: {
      status: 'COMPLETED',
      completedAt: new Date(),
    },
  });

  // Notify citizen (if completed by someone else)
  if (!isCreator) {
    await prisma.notification.create({
      data: {
        userId: request.citizenId,
        title: 'Assistance Marked Completed',
        message: `Your assistance request "${request.title}" has been marked completed by ${req.user.name}. Thank you for using JANASATHI!`,
        type: 'ASSISTANCE',
        link: `/community/requests/${request.id}`,
      },
    });
  }

  res.json({ success: true, message: 'Assistance request marked completed successfully.' });
};

/**
 * Verified NGOs Directory
 */
export const getNGOs = async (req: Request, res: Response): Promise<void> => {
  const { search, district } = req.query as { [key: string]: string };

  const whereClause: any = {
    verificationStatus: 'VERIFIED',
  };

  if (district && district !== 'ALL') {
    whereClause.serviceAreas = { contains: district };
  }

  if (search && search.trim()) {
    whereClause.OR = [
      { organizationName: { contains: search.trim() } },
      { description: { contains: search.trim() } },
      { address: { contains: search.trim() } },
    ];
  }

  const ngos = await prisma.organization.findMany({
    where: whereClause,
    include: {
      user: { select: { name: true, email: true } },
    },
    orderBy: { organizationName: 'asc' },
  });

  const parsed = ngos.map((n) => ({
    ...n,
    serviceAreas: JSON.parse(n.serviceAreas || '[]'),
  }));

  res.json({ success: true, count: parsed.length, ngos: parsed });
};
