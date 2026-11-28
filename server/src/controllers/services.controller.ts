import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { calculateDistanceKm } from '../utils/distance';

export const getServices = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const {
    category,
    search,
    district,
    city,
    latitude,
    longitude,
    radiusKm = '50',
    favoritesOnly,
  } = req.query as { [key: string]: string };

  const userLat = latitude ? parseFloat(latitude) : undefined;
  const userLng = longitude ? parseFloat(longitude) : undefined;
  const maxRadius = parseFloat(radiusKm);

  // If user is authenticated, retrieve their saved favorite service IDs
  let savedServiceIds = new Set<string>();
  if (req.user) {
    const saved = await prisma.savedService.findMany({
      where: { userId: req.user.userId },
      select: { serviceId: true },
    });
    savedServiceIds = new Set(saved.map((s) => s.serviceId));
  }

  const whereClause: any = {
    isVerified: true,
  };

  if (category && category !== 'ALL') {
    whereClause.categoryCode = category;
  }

  if (district && district !== 'ALL') {
    whereClause.district = { contains: district };
  }

  if (city && city !== 'ALL') {
    whereClause.city = { contains: city };
  }

  if (search && search.trim()) {
    whereClause.OR = [
      { name: { contains: search.trim() } },
      { address: { contains: search.trim() } },
      { description: { contains: search.trim() } },
    ];
  }

  const services = await prisma.publicService.findMany({
    where: whereClause,
    include: { category: true },
    orderBy: { name: 'asc' },
  });

  // Attach distance and favorite status
  let results = services.map((srv) => {
    let distanceKm: number | undefined;
    if (userLat !== undefined && userLng !== undefined) {
      distanceKm = calculateDistanceKm(userLat, userLng, srv.latitude, srv.longitude);
    }
    return {
      ...srv,
      distanceKm,
      isFavorite: savedServiceIds.has(srv.id),
    };
  });

  // Filter by radius if coordinates provided
  if (userLat !== undefined && userLng !== undefined) {
    results = results
      .filter((srv) => srv.distanceKm !== undefined && srv.distanceKm <= maxRadius)
      .sort((a, b) => (a.distanceKm ?? 999999) - (b.distanceKm ?? 999999));
  }

  // Filter favorites if requested
  if (favoritesOnly === 'true' && req.user) {
    results = results.filter((srv) => srv.isFavorite);
  }

  res.json({
    success: true,
    count: results.length,
    services: results,
  });
};

export const getServiceCategories = async (_req: Request, res: Response): Promise<void> => {
  const categories = await prisma.serviceCategory.findMany({
    include: {
      _count: {
        select: { services: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  res.json({ success: true, categories });
};

export const getServiceById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;

  const service = await prisma.publicService.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!service) {
    res.status(404).json({ success: false, message: 'Service not found.' });
    return;
  }

  let isFavorite = false;
  if (req.user) {
    const saved = await prisma.savedService.findUnique({
      where: {
        userId_serviceId: {
          userId: req.user.userId,
          serviceId: service.id,
        },
      },
    });
    isFavorite = !!saved;
  }

  res.json({ success: true, service: { ...service, isFavorite } });
};

export const toggleFavoriteService = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  const { id } = req.params;

  const service = await prisma.publicService.findUnique({ where: { id } });
  if (!service) {
    res.status(404).json({ success: false, message: 'Service not found.' });
    return;
  }

  const existing = await prisma.savedService.findUnique({
    where: {
      userId_serviceId: {
        userId: req.user.userId,
        serviceId: id,
      },
    },
  });

  if (existing) {
    await prisma.savedService.delete({ where: { id: existing.id } });
    res.json({ success: true, isFavorite: false, message: 'Removed from saved services' });
  } else {
    await prisma.savedService.create({
      data: {
        userId: req.user.userId,
        serviceId: id,
      },
    });
    res.json({ success: true, isFavorite: true, message: 'Added to saved services' });
  }
};

export const createService = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const data = req.body;

  if (!data.name || !data.categoryCode || !data.address || !data.phone || data.latitude === undefined || data.longitude === undefined) {
    res.status(400).json({
      success: false,
      message: 'Missing required fields: name, categoryCode, address, phone, latitude, longitude',
    });
    return;
  }

  // Validate categoryCode existence
  const cat = await prisma.serviceCategory.findUnique({ where: { code: data.categoryCode } });
  if (!cat) {
    res.status(400).json({ success: false, message: `Service category '${data.categoryCode}' does not exist.` });
    return;
  }

  const service = await prisma.publicService.create({
    data: {
      name: data.name,
      categoryCode: data.categoryCode,
      address: data.address,
      district: data.district || 'Davanagere',
      city: data.city || 'Davanagere',
      latitude: parseFloat(data.latitude),
      longitude: parseFloat(data.longitude),
      phone: data.phone,
      emergencyPhone: data.emergencyPhone,
      openingHours: data.openingHours || '24/7',
      isVerified: data.isVerified !== undefined ? data.isVerified : true,
      sourceOfInfo: data.sourceOfInfo || 'Official Municipal Administration',
      description: data.description,
    },
    include: { category: true },
  });

  res.status(201).json({ success: true, message: 'Service created successfully', service });
};

export const updateService = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const data = req.body;

  const existing = await prisma.publicService.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Public service not found.' });
    return;
  }

  if (data.categoryCode) {
    const cat = await prisma.serviceCategory.findUnique({ where: { code: data.categoryCode } });
    if (!cat) {
      res.status(400).json({ success: false, message: `Service category '${data.categoryCode}' does not exist.` });
      return;
    }
  }

  const service = await prisma.publicService.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.categoryCode && { categoryCode: data.categoryCode }),
      ...(data.address && { address: data.address }),
      ...(data.district && { district: data.district }),
      ...(data.city && { city: data.city }),
      ...(data.latitude !== undefined && { latitude: parseFloat(data.latitude) }),
      ...(data.longitude !== undefined && { longitude: parseFloat(data.longitude) }),
      ...(data.phone && { phone: data.phone }),
      ...(data.emergencyPhone !== undefined && { emergencyPhone: data.emergencyPhone }),
      ...(data.openingHours && { openingHours: data.openingHours }),
      ...(data.isVerified !== undefined && { isVerified: data.isVerified }),
      ...(data.sourceOfInfo && { sourceOfInfo: data.sourceOfInfo }),
      ...(data.description !== undefined && { description: data.description }),
    },
    include: { category: true },
  });

  res.json({ success: true, message: 'Service updated successfully', service });
};

export const deleteService = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;

  const existing = await prisma.publicService.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Public service not found.' });
    return;
  }

  await prisma.publicService.delete({ where: { id } });
  res.json({ success: true, message: 'Service deleted successfully' });
};
