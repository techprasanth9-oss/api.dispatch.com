import mongoose, { Schema, type Document } from 'mongoose';

// SuperAdmin — platform-level admin (not scoped to a workspace).
// Migrated from Postgres/Drizzle to Mongoose so the app has a single
// datastore. Auth flow is unchanged (bcrypt password, JWT + Redis refresh).

export interface ISuperAdminDocument extends Document {
  name: string;
  email: string;
  password: string;
  status: 'active' | 'disabled';
  createdAt: Date;
  updatedAt: Date;
}

const superAdminSchema = new Schema<ISuperAdminDocument>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    status: { type: String, enum: ['active', 'disabled'], default: 'active' },
  },
  { timestamps: true },
);

export const SuperAdmin = mongoose.model<ISuperAdminDocument>('SuperAdmin', superAdminSchema);
