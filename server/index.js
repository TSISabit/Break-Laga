import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Score from './models/Score.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS — ট্রেইলিং স্ল্যাশ থাকলেও যেন ঝামেলা না করে
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  ...(process.env.CLIENT_URL
    ? process.env.CLIENT_URL.split(',').map((u) => u.trim().replace(/\/$/, ''))
    : []),
];

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, '');
      if (allowedOrigins.includes(cleanOrigin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '16kb' }));

// সহজ ইন-মেমরি রেট লিমিটার (প্রতি মিনিটে সর্বোচ্চ ৩০ বার স্কোর সাবমিট)
const rateMap = new Map();
function scoreRateLimiter(req, res, next) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000;
  const record = rateMap.get(ip) || { count: 0, start: now };

  if (now - record.start > windowMs) {
    rateMap.set(ip, { count: 1, start: now });
    return next();
  }

  if (record.count >= 30) {
    return res
      .status(429)
      .json({ success: false, message: 'একটু ধীরে খেলো মামা! কিছুক্ষণ পর আবার চেষ্টা করো।' });
  }

  record.count += 1;
  rateMap.set(ip, record);
  return next();
}

// কোনো ডেমো ডেটা নেই — একদম ক্লিন স্টার্ট
let isDbConnected = false;
const memoryScores = [];

async function connectDB() {
  if (!process.env.MONGODB_URI) {
    console.warn('⚠️ MONGODB_URI পাওয়া যায়নি — ইন-মেমরি মোডে চলছে।');
    return;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 6000,
    });
    isDbConnected = true;
    console.log('✅ MongoDB Atlas কানেক্ট হয়েছে (Break Laga DB)');
  } catch (error) {
    console.warn('⚠️ MongoDB কানেক্ট হয়নি — ইন-মেমরি মোডে চলছে:', error.message);
    isDbConnected = false;
  }
}

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'ব্রেক লাগা! API সচল আছে।',
    database: isDbConnected ? 'MongoDB Connected' : 'In-Memory Fallback',
  });
});

// POST /api/scores — নতুন স্কোর সেভ করা
app.post('/api/scores', scoreRateLimiter, async (req, res) => {
  try {
    const { playerName, district, score, lanesCrossed, handRaisesUsed, killedBy } = req.body;

    const cleanLanes = Math.max(0, Math.min(Math.floor(Number(lanesCrossed) || 0), 5000));
    const cleanHands = Math.max(0, Math.min(Math.floor(Number(handRaisesUsed) || 0), 2000));
    const maxPossibleScore = cleanLanes * 10 + cleanHands * 40 + 50;
    const rawScore = Math.max(0, Math.min(Math.floor(Number(score) || 0), 100000));
    const cleanScore = Math.min(rawScore, maxPossibleScore);

    const cleanName = String(playerName || 'অজানা পথচারী').trim().slice(0, 20) || 'অজানা পথচারী';
    const cleanDistrict = String(district || 'ঢাকা').trim().slice(0, 30) || 'ঢাকা';
    const cleanKiller = String(killedBy || 'লেগুনা').trim().slice(0, 30) || 'লেগুনা';

    if (isDbConnected) {
      const saved = await Score.create({
        playerName: cleanName,
        district: cleanDistrict,
        score: cleanScore,
        lanesCrossed: cleanLanes,
        handRaisesUsed: cleanHands,
        killedBy: cleanKiller,
      });

      const higherPlayers = await Score.aggregate([
        {
          $group: {
            _id: { name: { $toLower: '$playerName' }, district: '$district' },
            bestScore: { $max: '$score' },
          },
        },
        { $match: { bestScore: { $gt: cleanScore } } },
        { $count: 'count' },
      ]);

      return res.status(201).json({
        success: true,
        data: saved,
        rank: (higherPlayers[0]?.count || 0) + 1,
      });
    }

    const entry = {
      _id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      playerName: cleanName,
      district: cleanDistrict,
      score: cleanScore,
      lanesCrossed: cleanLanes,
      handRaisesUsed: cleanHands,
      killedBy: cleanKiller,
      createdAt: new Date(),
    };
    memoryScores.push(entry);

    const bestByPlayer = new Map();
    for (const s of memoryScores) {
      const key = `${s.playerName.toLowerCase()}__${s.district}`;
      const prev = bestByPlayer.get(key);
      if (!prev || s.score > prev.score) bestByPlayer.set(key, s);
    }
    const higherCount = Array.from(bestByPlayer.values()).filter((x) => x.score > cleanScore).length;

    return res.status(201).json({ success: true, data: entry, rank: higherCount + 1 });
  } catch (error) {
    console.error('Score save error:', error);
    return res.status(500).json({ success: false, message: 'স্কোর সেভ করতে সমস্যা হয়েছে।' });
  }
});

// GET /api/leaderboard — প্রতি প্লেয়ারের শুধু সেরা স্কোর (টপ ২০) ও টপ ১০ জেলা
app.get('/api/leaderboard', async (req, res) => {
  try {
    if (isDbConnected) {
      const topPlayers = await Score.aggregate([
        { $sort: { score: -1, createdAt: 1 } },
        {
          $group: {
            _id: {
              name: { $toLower: '$playerName' },
              district: '$district',
            },
            docId: { $first: '$_id' },
            playerName: { $first: '$playerName' },
            district: { $first: '$district' },
            score: { $first: '$score' },
            lanesCrossed: { $first: '$lanesCrossed' },
            killedBy: { $first: '$killedBy' },
            createdAt: { $first: '$createdAt' },
          },
        },
        { $sort: { score: -1, createdAt: 1 } },
        { $limit: 20 },
        {
          $project: {
            _id: '$docId',
            playerName: 1,
            district: 1,
            score: 1,
            lanesCrossed: 1,
            killedBy: 1,
            createdAt: 1,
          },
        },
      ]);

      const topDistricts = await Score.aggregate([
        {
          $group: {
            _id: '$district',
            totalScore: { $sum: '$score' },
            bestScore: { $max: '$score' },
            playersCount: { $sum: 1 },
          },
        },
        { $sort: { totalScore: -1 } },
        { $limit: 10 },
        {
          $project: {
            _id: 0,
            district: '$_id',
            totalScore: 1,
            bestScore: 1,
            playersCount: 1,
          },
        },
      ]);

      return res.json({ success: true, topPlayers, topDistricts });
    }

    // ইন-মেমরি ফলব্যাক (ইউনিক প্লেয়ারের বেস্ট স্কোর)
    const bestMap = new Map();
    for (const s of [...memoryScores].sort((a, b) => b.score - a.score)) {
      const key = `${s.playerName.toLowerCase()}__${s.district}`;
      if (!bestMap.has(key)) bestMap.set(key, s);
    }
    const topPlayers = Array.from(bestMap.values()).slice(0, 20);

    const districtMap = {};
    for (const s of memoryScores) {
      if (!districtMap[s.district]) {
        districtMap[s.district] = {
          district: s.district,
          totalScore: 0,
          bestScore: 0,
          playersCount: 0,
        };
      }
      districtMap[s.district].totalScore += s.score;
      districtMap[s.district].bestScore = Math.max(districtMap[s.district].bestScore, s.score);
      districtMap[s.district].playersCount += 1;
    }
    const topDistricts = Object.values(districtMap)
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 10);

    return res.json({ success: true, topPlayers, topDistricts });
  } catch (error) {
    console.error('Leaderboard error:', error);
    return res.status(500).json({ success: false, message: 'লিডারবোর্ড লোড করা যায়নি।' });
  }
});

// GET /api/stats — লাইভ দুর্ঘটনার পরিসংখ্যান
app.get('/api/stats', async (req, res) => {
  try {
    if (isDbConnected) {
      const totalRuns = await Score.countDocuments();
      const topKillers = await Score.aggregate([
        { $group: { _id: '$killedBy', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        { $project: { _id: 0, vehicle: '$_id', count: 1 } },
      ]);
      const highestRun = await Score.findOne()
        .sort({ score: -1 })
        .select('playerName score district')
        .lean();

      return res.json({
        success: true,
        totalRuns,
        topKillers,
        highestRun: highestRun || null,
      });
    }

    const killerCount = {};
    for (const s of memoryScores) {
      killerCount[s.killedBy] = (killerCount[s.killedBy] || 0) + 1;
    }
    const topKillers = Object.entries(killerCount)
      .map(([vehicle, count]) => ({ vehicle, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    const sorted = [...memoryScores].sort((a, b) => b.score - a.score);

    return res.json({
      success: true,
      totalRuns: memoryScores.length,
      topKillers,
      highestRun: sorted[0] || null,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return res.status(500).json({ success: false, message: 'স্ট্যাটস লোড হয়নি।' });
  }
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚦 Break Laga! Server running on http://localhost:${PORT}`);
  });
});