import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { AuthenticatedRequest } from '../middleware/auth';

export const getSchemes = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { category, search, state = 'Karnataka', savedOnly } = req.query as { [key: string]: string };

  let savedSchemeIds = new Set<string>();
  if (req.user) {
    const saved = await prisma.savedScheme.findMany({
      where: { userId: req.user.userId },
      select: { schemeId: true },
    });
    savedSchemeIds = new Set(saved.map((s) => s.schemeId));
  }

  const whereClause: any = {
    isActive: true,
  };

  if (category && category !== 'ALL') {
    whereClause.categoryCode = category;
  }

  if (state && state !== 'ALL') {
    whereClause.state = state;
  }

  if (search && search.trim()) {
    whereClause.OR = [
      { name: { contains: search.trim() } },
      { shortDescription: { contains: search.trim() } },
      { detailedDescription: { contains: search.trim() } },
    ];
  }

  const schemes = await prisma.governmentScheme.findMany({
    where: whereClause,
    include: { category: true },
    orderBy: { name: 'asc' },
  });

  let parsed = schemes.map((s) => ({
    ...s,
    eligibilityCriteria: JSON.parse(s.eligibilityCriteria || '[]'),
    benefits: JSON.parse(s.benefits || '[]'),
    requiredDocuments: JSON.parse(s.requiredDocuments || '[]'),
    applicationProcess: JSON.parse(s.applicationProcess || '[]'),
    isSaved: savedSchemeIds.has(s.id),
  }));

  if (savedOnly === 'true' && req.user) {
    parsed = parsed.filter((s) => s.isSaved);
  }

  res.json({
    success: true,
    count: parsed.length,
    schemes: parsed,
  });
};

export const getSchemeCategories = async (_req: Request, res: Response): Promise<void> => {
  const categories = await prisma.schemeCategory.findMany({
    include: {
      _count: {
        select: { schemes: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  res.json({ success: true, categories });
};

export const getSchemeById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;

  const scheme = await prisma.governmentScheme.findUnique({
    where: { id },
    include: { category: true },
  });

  if (!scheme) {
    res.status(404).json({ success: false, message: 'Scheme not found.' });
    return;
  }

  let isSaved = false;
  if (req.user) {
    const saved = await prisma.savedScheme.findUnique({
      where: {
        userId_schemeId: {
          userId: req.user.userId,
          schemeId: scheme.id,
        },
      },
    });
    isSaved = !!saved;
  }

  res.json({
    success: true,
    scheme: {
      ...scheme,
      eligibilityCriteria: JSON.parse(scheme.eligibilityCriteria || '[]'),
      benefits: JSON.parse(scheme.benefits || '[]'),
      requiredDocuments: JSON.parse(scheme.requiredDocuments || '[]'),
      applicationProcess: JSON.parse(scheme.applicationProcess || '[]'),
      isSaved,
    },
  });
};

export const toggleSaveScheme = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  const { id } = req.params;

  const scheme = await prisma.governmentScheme.findUnique({ where: { id } });
  if (!scheme) {
    res.status(404).json({ success: false, message: 'Scheme not found.' });
    return;
  }

  const existing = await prisma.savedScheme.findUnique({
    where: {
      userId_schemeId: {
        userId: req.user.userId,
        schemeId: id,
      },
    },
  });

  if (existing) {
    await prisma.savedScheme.delete({ where: { id: existing.id } });
    res.json({ success: true, isSaved: false, message: 'Scheme removed from saved bookmarks' });
  } else {
    await prisma.savedScheme.create({
      data: {
        userId: req.user.userId,
        schemeId: id,
      },
    });
    res.json({ success: true, isSaved: true, message: 'Scheme saved to your bookmarks' });
  }
};

/**
 * Intelligent Scheme Eligibility Questionnaire Evaluation
 */
export const checkSchemeEligibility = async (req: Request, res: Response): Promise<void> => {
  const {
    gender,
    age,
    annualIncome,
    occupation,
    isBPL,
    hasDisability,
    isStudent,
    state = 'Karnataka',
  } = req.body;

  const parsedAge = age ? parseInt(age, 10) : 25;
  const parsedIncome = annualIncome !== undefined ? parseFloat(annualIncome) : 150000;

  const allSchemes = await prisma.governmentScheme.findMany({
    where: { isActive: true },
    include: { category: true },
  });

  const evaluatedSchemes = allSchemes.map((s) => {
    let matchScore = 50;
    const reasons: string[] = [];

    // State check
    if (s.state === state || s.state === 'Central' || s.state === 'National') {
      matchScore += 10;
    }

    // Gender specific
    if (s.categoryCode === 'WOMEN_AND_CHILD_WELFARE' || s.name.includes('Lakshmi') || s.name.includes('Shakti')) {
      if (gender === 'Female') {
        matchScore += 35;
        reasons.push('Specifically designed for women empowerment.');
      } else {
        matchScore -= 40;
      }
    }

    // Youth / Unemployment
    if (s.categoryCode === 'EMPLOYMENT' || s.name.includes('Yuva Nidhi')) {
      if (occupation === 'Unemployed' || (parsedAge >= 18 && parsedAge <= 30)) {
        matchScore += 30;
        reasons.push('Matches unemployed or educated youth looking for livelihood support.');
      }
    }

    // Senior Citizen
    if (s.categoryCode === 'SENIOR_CITIZENS' || s.name.includes('Sandhya Suraksha')) {
      if (parsedAge >= 60 || occupation === 'Senior Citizen') {
        matchScore += 40;
        reasons.push(`Targeted for seniors (age: ${parsedAge}).`);
      } else {
        matchScore -= 30;
      }
    }

    // Disability
    if (s.categoryCode === 'DISABILITY_SUPPORT') {
      if (hasDisability) {
        matchScore += 45;
        reasons.push('Tailored support for persons with benchmark disabilities.');
      } else {
        matchScore -= 40;
      }
    }

    // Agriculture
    if (s.categoryCode === 'AGRICULTURE') {
      if (occupation === 'Farmer') {
        matchScore += 40;
        reasons.push('Designed for farmers and land cultivators.');
      } else {
        matchScore -= 20;
      }
    }

    // Student / Scholarship
    if (s.categoryCode === 'SCHOLARSHIPS' || s.categoryCode === 'EDUCATION') {
      if (isStudent || occupation === 'Student' || parsedAge <= 25) {
        matchScore += 35;
        reasons.push('Provides educational allowance and scholarship benefits.');
      }
    }

    // Income criteria check
    if (s.incomeLimit && s.incomeLimit > 0) {
      if (parsedIncome <= s.incomeLimit) {
        matchScore += 20;
        reasons.push(`Income (₹${parsedIncome.toLocaleString('en-IN')}) is within qualifying limit of ₹${s.incomeLimit.toLocaleString('en-IN')}.`);
      } else {
        matchScore -= 25;
      }
    } else if (isBPL) {
      matchScore += 15;
      reasons.push('BPL ration card holders get priority access.');
    }

    // Universal schemes like Gruha Jyothi or Ayushman Bharat
    if (s.name.includes('Gruha Jyothi') || s.name.includes('Ayushman')) {
      matchScore = Math.max(matchScore, 85);
      reasons.push('Universal citizen entitlement program in Karnataka.');
    }

    return {
      ...s,
      eligibilityCriteria: JSON.parse(s.eligibilityCriteria || '[]'),
      benefits: JSON.parse(s.benefits || '[]'),
      requiredDocuments: JSON.parse(s.requiredDocuments || '[]'),
      applicationProcess: JSON.parse(s.applicationProcess || '[]'),
      matchScore: Math.min(100, Math.max(10, matchScore)),
      reasons,
    };
  });

  // Sort descending by matchScore
  const sorted = evaluatedSchemes
    .filter((s) => s.matchScore >= 40)
    .sort((a, b) => b.matchScore - a.matchScore);

  res.json({
    success: true,
    totalEvaluated: evaluatedSchemes.length,
    matchingCount: sorted.length,
    disclaimer:
      'Final eligibility and application decisions are made by the respective government authority. JANASATHI provides guidance based on published rules.',
    recommendations: sorted,
  });
};

export const createScheme = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const data = req.body;

  if (!data.name || !data.shortDescription || !data.detailedDescription || !data.categoryCode || !data.officialWebsite) {
    res.status(400).json({
      success: false,
      message: 'Missing required fields: name, shortDescription, detailedDescription, categoryCode, officialWebsite',
    });
    return;
  }

  // Validate categoryCode existence
  const cat = await prisma.schemeCategory.findUnique({ where: { code: data.categoryCode } });
  if (!cat) {
    res.status(400).json({ success: false, message: `Scheme category '${data.categoryCode}' does not exist.` });
    return;
  }

  const scheme = await prisma.governmentScheme.create({
    data: {
      name: data.name,
      shortDescription: data.shortDescription,
      detailedDescription: data.detailedDescription,
      state: data.state || 'Karnataka',
      categoryCode: data.categoryCode,
      eligibilityCriteria: JSON.stringify(data.eligibilityCriteria || []),
      benefits: JSON.stringify(data.benefits || []),
      requiredDocuments: JSON.stringify(data.requiredDocuments || []),
      applicationProcess: JSON.stringify(data.applicationProcess || []),
      officialWebsite: data.officialWebsite,
      lastVerifiedDate: data.lastVerifiedDate || new Date().toISOString().split('T')[0],
      isActive: data.isActive !== undefined ? data.isActive : true,
      targetGroup: data.targetGroup,
      incomeLimit: data.incomeLimit ? parseFloat(data.incomeLimit) : null,
      minAge: data.minAge ? parseInt(data.minAge, 10) : null,
      maxAge: data.maxAge ? parseInt(data.maxAge, 10) : null,
    },
    include: { category: true },
  });

  res.status(201).json({ success: true, message: 'Government scheme added successfully', scheme });
};

export const updateScheme = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;
  const data = req.body;

  const existing = await prisma.governmentScheme.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Government scheme not found.' });
    return;
  }

  if (data.categoryCode) {
    const cat = await prisma.schemeCategory.findUnique({ where: { code: data.categoryCode } });
    if (!cat) {
      res.status(400).json({ success: false, message: `Scheme category '${data.categoryCode}' does not exist.` });
      return;
    }
  }

  const scheme = await prisma.governmentScheme.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.shortDescription && { shortDescription: data.shortDescription }),
      ...(data.detailedDescription && { detailedDescription: data.detailedDescription }),
      ...(data.state && { state: data.state }),
      ...(data.categoryCode && { categoryCode: data.categoryCode }),
      ...(data.eligibilityCriteria && { eligibilityCriteria: JSON.stringify(data.eligibilityCriteria) }),
      ...(data.benefits && { benefits: JSON.stringify(data.benefits) }),
      ...(data.requiredDocuments && { requiredDocuments: JSON.stringify(data.requiredDocuments) }),
      ...(data.applicationProcess && { applicationProcess: JSON.stringify(data.applicationProcess) }),
      ...(data.officialWebsite && { officialWebsite: data.officialWebsite }),
      ...(data.lastVerifiedDate && { lastVerifiedDate: data.lastVerifiedDate }),
      ...(data.isActive !== undefined && { isActive: data.isActive }),
      ...(data.targetGroup !== undefined && { targetGroup: data.targetGroup }),
      ...(data.incomeLimit !== undefined && { incomeLimit: data.incomeLimit ? parseFloat(data.incomeLimit) : null }),
      ...(data.minAge !== undefined && { minAge: data.minAge ? parseInt(data.minAge, 10) : null }),
      ...(data.maxAge !== undefined && { maxAge: data.maxAge ? parseInt(data.maxAge, 10) : null }),
    },
    include: { category: true },
  });

  res.json({ success: true, message: 'Scheme updated successfully', scheme });
};

export const deleteScheme = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { id } = req.params;

  const existing = await prisma.governmentScheme.findUnique({ where: { id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Government scheme not found.' });
    return;
  }

  await prisma.governmentScheme.delete({ where: { id } });
  res.json({ success: true, message: 'Scheme removed successfully' });
};
