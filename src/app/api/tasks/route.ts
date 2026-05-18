import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Task from '@/models/Task'
import { getUserFromToken } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const user = getUserFromToken(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  await connectDB()
  const tasks = await Task.find({ userId: user.id }).sort({ createdAt: -1 })
  return NextResponse.json(tasks)
}

export async function POST(req: NextRequest) {
  try {
    const user = getUserFromToken(req)
    console.log('User from token:', user)

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    await connectDB()
    const body = await req.json()
    console.log('Request body:', body)

    const task = await Task.create({ ...body, userId: user.id })
    return NextResponse.json(task, { status: 201 })
  } catch (err: any) {
    console.error('Task creation error:', err.message)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}