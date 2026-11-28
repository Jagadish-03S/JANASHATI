import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { calculateDistanceKm } from '../utils/distance';
import { createComplaintSchema, updateComplaintStatusSchema } from '../validators/complaint.validator';

/**
 * List all municipal departments
 */
export const getDepartments = async (_req: Request, res: Response): Promise<void> => {
  const departments = await prisma.department.findMany({
    orderBy: { name: 'asc' },
  });
  res.json({ success: true, count: departments.length, departments });
};

export const createComplaint = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required' });
    return;
  }

  const data = createComplaintSchema.parse(req.body);

  // 1. Duplicate Complaint Detection (within 250m matching category that is active)
  let potentialDuplicate: any = null;
  const activeStatuses = ['SUBMITTED', 'UNDER_REVIEW', 'ASSIGNED', 'IN_PROGRESS'];

  if (data.latitude && data.longitude) {
    const nearbyComplaints = await prisma.complaint.findMany({
      where: {
        category: data.category,
        status: { in: activeStatuses },
        district: data.district,
      },
      include: { user: { select: { name: true } } },
    });

    for (const c of nearbyComplaints) {
      if (c.latitude && c.longitude) {
        const dist = calculateDistanceKm(data.latitude, data.longitude, c.latitude, c.longitude);
        if (dist <= 0.25) { // within 250 meters
          potentialDuplicate = {
            trackingId: c.trackingId,
            title: c.title,
            distanceMeters: Math.round(dist * 1000),
            status: c.status,
            createdAt: c.createdAt,
          };
          break;
        }
      }
    }
  }

  // 2. Collision-resistant Tracking ID Generation: JNS-YYYY-XXXXX-RAND
  const currentYear = new Date().getFullYear();
  let trackingId = '';
  let isUnique = false;
  let attempts = 0;

  while (!isUnique && attempts < 10) {
    attempts++;
    const countThisYear = await prisma.complaint.count();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const trackingSeq = (countThisYear + attempts + 100).toString().padStart(5, '0');
    const candidate = `JNS-${currentYear}-${trackingSeq}-${randomSuffix}`;
    const exists = await prisma.complaint.findUnique({ where: { trackingId: candidate } });
    if (!exists) {
      trackingId = candidate;
      isUnique = true;
    }
  }

  if (!trackingId) {
    trackingId = `JNS-${currentYear}-${Date.now()}`;
  }

  // 3. Create complaint in database
  const complaint = await prisma.complaint.create({
    data: {
      trackingId,
      title: data.title,
      category: data.category,
      description: data.description,
      priority: data.priority,
      district: data.district,
      city: data.city,
      locality: data.locality,
      latitude: data.latitude,
      longitude: data.longitude,
      userId: req.user.userId,
      images: {
        create: data.imageUrls.map((url) => ({
          url,
        })),
      },
      updates: {
        create: {
          status: 'SUBMITTED',
          notes: 'Civic grievance officially registered on JANASATHI portal.',
          updatedBy: 'Citizen',
        },
      },
    },
    include: {
      images: true,
      updates: true,
      department: true,
    },
  });

  // Create citizen in-app notification
  await prisma.notification.create({
    data: {
      userId: req.user.userId,
      title: `Complaint Logged: ${trackingId}`,
      message: `Your grievance regarding "${data.title}" has been registered. Tracking ID: ${trackingId}`,
      type: 'COMPLAINT',
      link: `/complaints/${trackingId}`,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Complaint submitted successfully',
    trackingId,
    complaint,
    potentialDuplicateWarning: potentialDuplicate
      ? {
          message: 'Notice: A similar active issue was recently reported nearby. Our civic desk will cross-reference this.',
          duplicate: potentialDuplicate,
        }
      : null,
  });
};

export const getComplaints = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { category, status, district, locality, search, myOnly } = req.query as { [key: string]: string };

  const whereClause: any = {};

  if (category && category !== 'ALL') {
    whereClause.category = category;
  }

  if (status && status !== 'ALL') {
    whereClause.status = status;
  }

  if (district && district !== 'ALL') {
    whereClause.district = { contains: district };
  }

  if (locality && locality.trim()) {
    whereClause.locality = { contains: locality.trim() };
  }

  if (search && search.trim()) {
    whereClause.OR = [
      { title: { contains: search.trim() } },
      { description: { contains: search.trim() } },
      { trackingId: { contains: search.trim() } },
      { locality: { contains: search.trim() } },
    ];
  }

  // If user requests "myOnly" or is a regular citizen viewing their list
  if (myOnly === 'true' && req.user) {
    whereClause.userId = req.user.userId;
  }

  const complaints = await prisma.complaint.findMany({
    where: whereClause,
    include: {
      images: true,
      department: true,
      updates: { orderBy: { createdAt: 'desc' } },
      user: { select: { id: true, name: true, phone: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  // Mask private phone numbers for public/non-admin view
  const isElevated = req.user && ['ADMIN', 'NGO'].includes(req.user.role);
  const sanitized = complaints.map((c) => ({
    ...c,
    user: c.user
      ? {
          name: c.user.name,
          phone:
            isElevated || (req.user && req.user.userId === c.userId)
              ? c.user.phone
              : `${c.user.phone.slice(0, 3)}****${c.user.phone.slice(-3)}`,
        }
      : null,
  }));

  res.json({
    success: true,
    count: sanitized.length,
    complaints: sanitized,
  });
};

export const getComplaintByTrackingId = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { trackingId } = req.params;

  const complaint = await prisma.complaint.findFirst({
    where: {
      OR: [{ trackingId }, { id: trackingId }],
    },
    include: {
      images: true,
      department: true,
      updates: { orderBy: { createdAt: 'asc' } },
      user: { select: { id: true, name: true, phone: true } },
    },
  });

  if (!complaint) {
    res.status(404).json({ success: false, message: 'Complaint not found.' });
    return;
  }

  const isElevated = req.user && ['ADMIN', 'NGO'].includes(req.user.role);
  const isOwner = req.user && req.user.userId === complaint.userId;

  const sanitized = {
    ...complaint,
    user: complaint.user
      ? {
          name: complaint.user.name,
          phone:
            isElevated || isOwner
              ? complaint.user.phone
              : `${complaint.user.phone.slice(0, 3)}****${complaint.user.phone.slice(-3)}`,
        }
      : null,
  };

  res.json({ success: true, complaint: sanitized });
};

export const addComplaintComment = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  const { trackingId } = req.params;
  const { notes } = req.body;

  if (!notes || notes.trim().length < 3) {
    res.status(400).json({ success: false, message: 'Valid note message is required (min 3 chars).' });
    return;
  }

  const complaint = await prisma.complaint.findFirst({
    where: {
      OR: [{ trackingId }, { id: trackingId }],
    },
  });

  if (!complaint) {
    res.status(404).json({ success: false, message: 'Complaint not found.' });
    return;
  }

  const update = await prisma.complaintUpdate.create({
    data: {
      complaintId: complaint.id,
      status: complaint.status as any,
      notes: notes.trim(),
      updatedBy: req.user.name,
    },
  });

  res.status(201).json({ success: true, message: 'Information added to complaint timeline', update });
};

/**
 * Update complaint status & department (Admin Only)
 */
export const updateComplaintStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { trackingId } = req.params;
  const data = updateComplaintStatusSchema.parse(req.body);

  const complaint = await prisma.complaint.findFirst({
    where: {
      OR: [{ trackingId }, { id: trackingId }],
    },
  });

  if (!complaint) {
    res.status(404).json({ success: false, message: 'Complaint not found.' });
    return;
  }

  // Resolve department by ID or Code if provided
  let validDepartmentId: string | undefined = undefined;
  if (data.departmentId) {
    const dept = await prisma.department.findFirst({
      where: {
        OR: [{ id: data.departmentId }, { code: data.departmentId }],
      },
    });

    if (!dept) {
      res.status(400).json({
        success: false,
        message: `Department '${data.departmentId}' not found. Please choose a valid municipal department.`,
      });
      return;
    }
    validDepartmentId = dept.id;
  }

  const isResolved = data.status === 'RESOLVED';

  const updatedComplaint = await prisma.complaint.update({
    where: { id: complaint.id },
    data: {
      status: data.status as any,
      ...(validDepartmentId && { departmentId: validDepartmentId }),
      ...(data.resolutionNotes && { resolutionNotes: data.resolutionNotes }),
      ...(isResolved && { resolvedAt: new Date() }),
      updates: {
        create: {
          status: data.status as any,
          notes: data.notes,
          updatedBy: req.user?.name || 'Authorized Administrator',
        },
      },
    },
    include: {
      updates: { orderBy: { createdAt: 'desc' } },
      department: true,
    },
  });

  // Notify citizen
  await prisma.notification.create({
    data: {
      userId: complaint.userId,
      title: `Status Updated: ${complaint.trackingId}`,
      message: `Your grievance has been updated to "${data.status}". Note: ${data.notes}`,
      type: 'COMPLAINT',
      link: `/complaints/${complaint.trackingId}`,
    },
  });

  res.json({
    success: true,
    message: `Complaint ${complaint.trackingId} status updated to ${data.status}.`,
    complaint: updatedComplaint,
  });
};
