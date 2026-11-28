import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { config } from '../config';
import { AuthenticatedRequest } from '../middleware/auth';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini client if API key is provided
let genAI: GoogleGenerativeAI | null = null;
if (config.ai.geminiApiKey) {
  try {
    genAI = new GoogleGenerativeAI(config.ai.geminiApiKey);
  } catch (err) {
    console.warn('Failed to initialize GoogleGenerativeAI client with provided key:', err);
  }
}

interface ChatMessage {
  sender: 'user' | 'model';
  content: string;
}

/**
 * Intelligent civic knowledge retrieval to ground AI responses
 */
async function getCivicKnowledgeContext(query: string, language: string) {
  const schemes = await prisma.governmentScheme.findMany({
    where: { isActive: true },
    select: {
      name: true,
      categoryCode: true,
      shortDescription: true,
      eligibilityCriteria: true,
      benefits: true,
      officialWebsite: true,
    },
    take: 6,
  });

  const services = await prisma.publicService.findMany({
    where: { isVerified: true },
    select: {
      name: true,
      categoryCode: true,
      address: true,
      phone: true,
      emergencyPhone: true,
      openingHours: true,
    },
    take: 8,
  });

  return `
SYSTEM KNOWLEDGE BASE - JANASATHI (Civic Tech Platform - Davanagere, Karnataka):
Emergency Numbers: Police: 112 | Ambulance: 108 | Fire: 101 | Electricity Helpline: 1912 | Women Helpline: 1091 | Childline: 1098.

Verified Healthcare & Emergency Services in Davanagere:
${services.map(s => `- ${s.name} (${s.categoryCode}): ${s.address}. Phone: ${s.phone}${s.emergencyPhone ? ` / ${s.emergencyPhone}` : ''}. Hours: ${s.openingHours}`).join('\n')}

Verified Government Schemes in Karnataka:
${schemes.map(s => `- ${s.name} (${s.categoryCode}): ${s.shortDescription}. Official Portal: ${s.officialWebsite}`).join('\n')}
`;
}

/**
 * High-quality fallback answers when external Gemini API is unconfigured or rate-limited
 */
function getKnowledgeBaseFallback(query: string, language: string): { reply: string; sources: string[] } {
  const q = query.toLowerCase();

  if (q.includes('hospital') || q.includes('emergency') || q.includes('doctor') || q.includes('ಆಸ್ಪತ್ರೆ') || q.includes('अस्पताल')) {
    if (language === 'Kannada') {
      return {
        reply: `ದಾವಣಗೆರೆಯಲ್ಲಿ ಪ್ರಮುಖ ತುರ್ತು ಮತ್ತು ಸರ್ಕಾರಿ ಆಸ್ಪತ್ರೆಗಳು:\n1. ಚಿಗಟೇರಿ ಜಿಲ್ಲಾ ಸಾರ್ವಜನಿಕ ಆಸ್ಪತ್ರೆ (MCC B ಬ್ಲಾಕ್) - ಫೋನ್: 08192-230433 / ತುರ್ತು 108 (24/7 ತುರ್ತು ಚಿಕಿತ್ಸೆ ಮತ್ತು ICU).\n2. ಜೆಜೆಎಂ ಮೆಡಿಕಲ್ ಕಾಲೇಜ್ ಮತ್ತು ಬಾಪೂಜಿ ಆಸ್ಪತ್ರೆ (MCC A ಬ್ಲಾಕ್) - ಫೋನ್: 08192-231388.\n3. ಎಸ್.ಎಸ್. ಇನ್ಸ್ಟಿಟ್ಯೂಟ್ ಆಫ್ ಮೆಡಿಕಲ್ ಸೈನ್ಸಸ್ (NH-4 ಬೈಪಾಸ್) - ಫೋನ್: 08192-261807.\n\nರಕ್ತದ ಅಗತ್ಯವಿದ್ದಲ್ಲಿ: ಭಾರತೀಯ ರೆಡ್ ಕ್ರಾಸ್ ರಕ್ತನಿಧಿ (08192-254112). ಜನಾಸತಿ ಆ್ಯಪ್‌ನಲ್ಲಿ 'Essential Services' ಪುಟದಲ್ಲಿ ನಕ್ಷೆ ಮತ್ತು ನೇರ ಸಂಪರ್ಕ ಮಾಹಿತಿ ಲಭ್ಯವಿದೆ.`,
        sources: ['District Health & Family Welfare Department Karnataka', 'Chigateri General Hospital Directory']
      };
    } else if (language === 'Hindi') {
      return {
        reply: `दावणगेरे में प्रमुख आपातकालीन और सामान्य अस्पताल:\n1. चिगतेरी जिला अस्पताल (MCC B ब्लॉक) - फोन: 08192-230433 / आपातकालीन: 108 (24/7 आपातकालीन ट्रॉमा और आईसीयू)।\n2. जेजेएम मेडिकल कॉलेज और बापूजी अस्पताल - फोन: 08192-231388।\n3. एसएस इंस्टीट्यूट ऑफ मेडिकल साइंसेज (NH-4 बाईपास) - फोन: 08192-261807।\n\nरक्त बैंक सहायता के लिए: रेड क्रॉस ब्लड बैंक (08192-254112)। ऐप के 'Services' मेनू से आप सीधे दिशा-निर्देश देख सकते हैं।`,
        sources: ['Karnataka Health Department', 'Red Cross Blood Bank Davanagere']
      };
    }
    return {
      reply: `Here are the primary verified hospitals and emergency medical facilities in Davanagere:\n\n1. **Chigateri General Hospital (District Hospital)** - MCC B Block, Davanagere (Phone: 08192-230433 / Emergency: 108). 24/7 government tertiary care, trauma centre & ICU.\n2. **JJM Medical College & Bapuji Hospital** - MCC A Block, Kuvempu Road (Phone: 08192-231388 / 08192-255555).\n3. **SS Institute of Medical Sciences & Research Centre** - NH-4 Bypass Road (Phone: 08192-261807).\n\nFor 24/7 Blood Requirements: **Indian Red Cross Society Blood Bank** (Phone: 08192-254112).\nFor generic affordable medicines: **Pradhan Mantri Jan Aushadhi Kendra** at Gandhi Circle.\n\nYou can also explore the interactive map under the **Services** section for live directions.`,
      sources: ['https://arogya.karnataka.gov.in', 'District Health Office Davanagere']
    };
  }

  if (q.includes('scheme') || q.includes('gruha') || q.includes('yuva') || q.includes('ಯೋಜನೆ') || q.includes('योजना')) {
    if (language === 'Kannada') {
      return {
        reply: `ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಪ್ರಮುಖ ಜನಕಲ್ಯಾಣ ಯೋಜನೆಗಳು:\n1. **ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆ**: ಮನೆಯ ಮಹಿಳಾ ಯಜಮಾನಿಗೆ ತಿಂಗಳಿಗೆ ₹2,000 ನೇರ ಆರ್ಥಿಕ ನೆರವು (ಸೇವಾ ಸಿಂಧು ಪೋರ್ಟಲ್ ಮೂಲಕ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ).\n2. **ಯುವ ನಿಧಿ ಯೋಜನೆ**: ನಿರುದ್ಯೋಗಿ ಪದವೀಧರರಿಗೆ ₹3,000/ತಿಂಗಳು ಮತ್ತು ಡಿಪ್ಲೋಮಾದಾರರಿಗೆ ₹1,500/ತಿಂಗಳು ನೆರವು.\n3. **ಗೃಹ ಜ್ಯೋತಿ ಯೋಜನೆ**: 200 ಯೂನಿಟ್‌ಗಳವರೆಗೆ ಉಚಿತ ಗೃಹಬಳಕೆಯ ವಿದ್ಯುತ್.\n4. **ಆಯುಷ್ಮಾನ್ ಭಾರತ್ - ಆರೋಗ್ಯ ಕರ್ನಾಟಕ**: ಕುಟುಂಬಕ್ಕೆ ₹5 ಲಕ್ಷದವರೆಗೆ ನಗದುರಹಿತ ಉಚಿತ ಚಿಕಿತ್ಸೆ.\n\nಜನಾಸತಿ 'Government Schemes' ವಿಭಾಗದಲ್ಲಿ 'Check Eligibility' ಕ್ಲಿಕ್ ಮಾಡಿ ನಿಮಗೆ ಸರಿಹೊಂದುವ ಯೋಜನೆಗಳನ್ನು ಕಂಡುಕೊಳ್ಳಿ.`,
        sources: ['https://sevasindhugs.karnataka.gov.in', 'Government of Karnataka Welfare Portal']
      };
    }
    return {
      reply: `Key Government Welfare Schemes available in Karnataka & Davanagere:\n\n1. **Gruha Lakshmi Scheme**: Provides ₹2,000/month direct financial assistance to the female head of the family. (Apply on Seva Sindhu portal).\n2. **Yuva Nidhi Scheme**: Unemployment allowance of ₹3,000/month for degree holders and ₹1,500/month for diploma holders.\n3. **Gruha Jyothi Scheme**: Up to 200 units of free domestic electricity per month.\n4. **Ayushman Bharat - Arogya Karnataka (AB-ArK)**: Up to ₹5,00,000 annual cashless healthcare cover per family at empanelled hospitals.\n5. **Sandhya Suraksha Yojana**: ₹1,200/month pension for senior citizens (65+ years).\n\nUse JANASATHI's **Eligibility Questionnaire** on the Schemes page to find programs personalized to your age, income, and occupation.`,
      sources: ['https://sevasindhugs.karnataka.gov.in', 'https://arogya.karnataka.gov.in']
    };
  }

  if (q.includes('complaint') || q.includes('road') || q.includes('pothole') || q.includes('garbage') || q.includes('ರಸ್ತೆ') || q.includes('ದೂರು') || q.includes('शिकायत')) {
    return {
      reply: `To report a civic problem in Davanagere:\n\n1. Click on **'Report Civic Issue'** on JANASATHI.\n2. Choose the category (e.g., Road Damage, Potholes, Garbage, Drainage, Streetlight Failure).\n3. Provide the locality (e.g. PJ Extension, Vidyanagar) and optionally use your device GPS for exact location pinpointing.\n4. Upload a photo of the problem.\n5. Submit to get an instant **Tracking ID** (e.g. JNS-2025-XXXXX).\n\nThe Davanagere City Corporation (CCCD) or relevant department will review, assign, and update resolution notes with a complete status timeline.`,
      sources: ['Davanagere City Corporation Grievance Redressal Protocol']
    };
  }

  return {
    reply: `Hello! I am **JANASATHI AI**, your civic assistance partner for public services, government welfare schemes, community support, and civic grievances in Davanagere and Karnataka.\n\nYou can ask me:\n- "How do I find nearby hospitals or blood banks in Davanagere?"\n- "What are the eligibility criteria for Gruha Lakshmi or Yuva Nidhi?"\n- "How do I report a pothole or streetlight failure?"\n- "How can I request essential grocery or elderly assistance?"\n\nHow can I help you today?`,
    sources: ['JANASATHI Civic Information System']
  };
}

export const chatWithAssistant = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const { message, conversationId, language = 'English', history = [] } = req.body;

  if (!message || !message.trim()) {
    res.status(400).json({ success: false, message: 'Message content is required.' });
    return;
  }

  const userQuery = message.trim();

  // If Gemini API is configured, use it with ground context; otherwise use robust fallback knowledge base
  let assistantReply = '';
  let sources: string[] = [];

  if (config.ai.geminiApiKey) {
    try {
      if (!genAI) {
        genAI = new GoogleGenerativeAI(config.ai.geminiApiKey);
      }

      const context = await getCivicKnowledgeContext(userQuery, language);

      const systemInstruction = `
You are JANASATHI AI, an official, courteous, and highly knowledgeable civic technology assistant for Davanagere, Karnataka, India.
Your mission is to help citizens discover essential public services, understand government welfare schemes, report civic complaints, and access community assistance.

Language Instruction:
Answer in ${language} (English, Kannada, or Hindi as requested). Use warm, respectful, civic-minded tone.

Safety & Accuracy Rules:
1. Ground your answers using the verified database knowledge provided below.
2. DO NOT invent fake scheme benefits, arbitrary eligibility criteria, or non-existent phone numbers.
3. NEVER provide medical diagnoses or legal guarantees. For medical issues, suggest visiting a doctor or calling 108.
4. For emergencies, always highlight 112 (Police), 108 (Ambulance), or 101 (Fire).
5. Include official website links (e.g., sevasindhugs.karnataka.gov.in) when discussing schemes.
6. If asked about reporting issues, guide them to use JANASATHI's Issue Reporting feature with tracking IDs.

${context}
`;

      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(`${systemInstruction}\n\nCitizen Query: ${userQuery}`);
      assistantReply = result.response.text() || '';
      sources = ['JANASATHI Verified Civic Directory', 'Government of Karnataka Official Portal'];
    } catch (err: any) {
      console.warn('Gemini API call failed, falling back to civic knowledge engine:', err.message);
      const fallback = getKnowledgeBaseFallback(userQuery, language);
      assistantReply = fallback.reply;
      sources = fallback.sources;
    }
  } else {
    // Graceful fallback when GEMINI_API_KEY is not configured
    const fallback = getKnowledgeBaseFallback(userQuery, language);
    assistantReply = fallback.reply;
    sources = fallback.sources;
  }

  // Persist conversation if user is logged in
  if (req.user) {
    try {
      let convId = conversationId;
      if (!convId) {
        const conv = await prisma.aIConversation.create({
          data: {
            userId: req.user.userId,
            title: userQuery.slice(0, 50),
            language,
          },
        });
        convId = conv.id;
      }

      await prisma.aIMessage.createMany({
        data: [
          { conversationId: convId, sender: 'user', content: userQuery },
          { conversationId: convId, sender: 'model', content: assistantReply, sources: JSON.stringify(sources) },
        ],
      });
    } catch (e) {
      console.error('Failed to log AI conversation:', e);
    }
  }

  res.json({
    success: true,
    reply: assistantReply,
    sources,
    geminiConfigured: !!config.ai.geminiApiKey,
  });
};

export const getConversationHistory = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Unauthorized' });
    return;
  }

  const conversations = await prisma.aIConversation.findMany({
    where: { userId: req.user.userId },
    include: {
      messages: { orderBy: { createdAt: 'asc' } },
    },
    orderBy: { updatedAt: 'desc' },
    take: 10,
  });

  res.json({ success: true, conversations });
};
