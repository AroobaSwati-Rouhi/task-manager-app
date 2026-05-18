import mongoose, { Schema, Document } from 'mongoose'

export type Priority = 'low' | 'medium' | 'high'

export interface ITask extends Document {
  title: string
  description?: string
  completed: boolean
  priority: Priority
  dueDate?: Date
  userId: mongoose.Types.ObjectId
}

const TaskSchema = new Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  completed:   { type: Boolean, default: false },
  priority:    { type: String, enum: ['low','medium','high'], default: 'medium' },
  dueDate:     { type: Date },
  userId:      { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true })

export default mongoose.models.Task ||
  mongoose.model('Task', TaskSchema)