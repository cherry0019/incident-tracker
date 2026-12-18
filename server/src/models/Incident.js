const mongoose = require('mongoose');

const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const STATUSES = ['open', 'investigating', 'resolved'];

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title must be at most 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description must be at most 2000 characters'],
      default: '',
    },
    service: {
      type: String,
      required: [true, 'Service is required'],
      trim: true,
      maxlength: [60, 'Service must be at most 60 characters'],
    },
    severity: {
      type: String,
      enum: { values: SEVERITIES, message: 'Severity must be one of: ' + SEVERITIES.join(', ') },
      default: 'medium',
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be one of: ' + STATUSES.join(', ') },
      default: 'open',
    },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });

// Keep resolvedAt consistent with status whenever a document is saved.
incidentSchema.pre('save', function (next) {
  if (this.isModified('status')) {
    this.resolvedAt = this.status === 'resolved' ? new Date() : null;
  }
  next();
});

module.exports = mongoose.model('Incident', incidentSchema);
module.exports.SEVERITIES = SEVERITIES;
module.exports.STATUSES = STATUSES;
