import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema(
  {
    playerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
      default: 'অজানা পথচারী',
    },
    district: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
      default: 'ঢাকা',
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100000,
    },
    lanesCrossed: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    handRaisesUsed: {
      type: Number,
      default: 0,
    },
    killedBy: {
      type: String,
      required: true,
      trim: true,
      default: 'লেগুনা',
    },
  },
  { timestamps: true }
);

scoreSchema.index({ score: -1 });
scoreSchema.index({ district: 1 });

const Score = mongoose.model('Score', scoreSchema);

export default Score;