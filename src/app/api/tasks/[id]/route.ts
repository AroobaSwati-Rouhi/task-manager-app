import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import Task from '@/models/Task'
import { getUserFromToken } from '@/lib/auth'

type RouteParams = {
  params: Promise<{ id: string }>
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const user = getUserFromToken(req)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 1. Await the params to safely extract the ID
    const { id } = await params

    await connectDB()
    const body = await req.json()

    // 2. Prevent the user from overwriting crucial system fields
    const { _id, userId, ...updateData } = body

    // 3. Update the task ensuring it belongs to the logged-in user
    const task = await Task.findOneAndUpdate(
      { _id: id, userId: user.id },
      { $set: updateData },
      { new: true, runValidators: true } // runValidators ensures priority enum is still checked on update
    )

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    return NextResponse.json(task)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest, { params }: RouteParams) {
  try {
    const user = getUserFromToken(req)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 1. Await the params here as well
    const { id } = await params

    await connectDB()
    
    const task = await Task.findOneAndDelete({ _id: id, userId: user.id })
    
    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    return NextResponse.json({ message: 'Deleted' })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}