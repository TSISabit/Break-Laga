import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Score from './models/Score.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL
      ? [process.env.CLIENT_URL, 'http://localhost:5173', 'http://localhost:3000']
      : '*',
    credentials: true,
  })
);
app.use(express.json());

// MongoDB Connection with graceful fallback flag
let isDbConnected = false;
const memoryScores = [
  {
    _id: 'demo-1',
    playerName: 'সাজ্জাদ মামা',
    district: 'ঢাকা',
    score: 420,
    lanesCrossed: 42,
    handRaisesUsed: 9,
    killedBy: 'তুরাগ বাস',
    createdAt: new Date(),
  },
  {
    _id: 'demo-2',
    playerName: 'তানভীর',
    district: 'চট্টগ্রাম',
    score: 310,
    lanesCrossed: 31,
    handRaisesUsed: 6,
    killedBy: 'উল্টো বাইক',
    createdAt: new Date(),
  },
  {
    _id: 'demo-3',
    playerName: 'রাকিব',
    district: 'কুমিল্লা',
    score: 250,
    lanesCrossed: 25,
    handRaisesUsed: 5,
    killedBy: 'লেগুনা',
    createdAt: new Date(),
  },
];

async function connectDB() {
  if (!process.env.MONGODB_URI) {
    console.warn('⚠️ MONGODB_URI নেই — ইন-মেমরি মোডে চলছে।');
    return;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    isDbConnected = true;
    console.log('✅ MongoDB কানেক্ট হয়েছে (Break Laga DB)');
  } catch (error) {
    console.warn('⚠️ MongoDB কানেক্ট হয়নি — আপাতত ইন-মেমরি মোডে চলছে:', error.message);
    isDbConnected = false;
  }
}

// Health Check Route
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'ব্রেক লাগা! API ফুল স্পিডে দৌড়াচ্ছে (হাত দেখালেও থামবে না)!',
    database: isDbConnected ? 'MongoDB Connected' : 'In-Memory Fallback',
  });
});

// POST /api/scores - নতুন স্কোর সেভ করা
app.post('/api/scores', async (req, res) => {
  try {
    const { playerName, district, score, lanesCrossed, handRaisesUsed, killedBy } = req.body;

    const cleanScore = Math.max(0, Math.min(Math.floor(Number(score) || 0), 100000));
    const cleanLanes = Math.max(0, Math.floor(Number(lanesCrossed) || 0));
    const cleanHands = Math.max(0, Math.floor(Number(handRaisesUsed) || 0));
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

      const higherCount = await Score.countDocuments({ score: { $gt: cleanScore } });
      return res.status(201).json({
        success: true,
        data: saved,
        rank: higherCount + 1,
      });
    }

    // Fallback in-memory
    const entry = {
      _id: `mem-${Date.now()}`,
      playerName: cleanName,
      district: cleanDistrict,
      score: cleanScore,
      lanesCrossed: cleanLanes,
      handRaisesUsed: cleanHands,
      killedBy: cleanKiller,
      createdAt: new Date(),
    };
    memoryScores.push(entry);
    memoryScores.sort((a, b) => b.score - a.score);
    const rank = memoryScores.findIndex((item) => item._id === entry._id) + 1;

    return res.status(201).json({ success: true, data: entry, rank });
  } catch (error) {
    console.error('Score save error:', error);
    return res.status(500).json({ success: false, message: 'স্কোর সেভ করতে সমস্যা হয়েছে।' });
  }
});

// GET /api/leaderboard - টপ ২০ প্লেয়ার ও টপ ১০ জেলা
app.get('/api/leaderboard', async (req, res) => {
  try {
    if (isDbConnected) {
      const topPlayers = await Score.find()
        .sort({ score: -1, createdAt: 1 })
        .limit(20)
        .select('playerName district score lanesCrossed killedBy createdAt')
        .lean();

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

    // Fallback in-memory
    const topPlayers = [...memoryScores].sort((a, b) => b.score - a.score).slice(0, 20);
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

// GET /api/stats - লাইভ দুর্ঘটনার পরিসংখ্যান (ভাইরাল ফিচার)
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
      const highestRun = await Score.findOne().sort({ score: -1 }).select('playerName score district').lean();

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