import { NextRequest, NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import User from '@/models/User'
import jwt from 'jsonwebtoken'

export async function POST(req: NextRequest) {
  try {
    console.log('Register route hit')

    await connectDB()
    console.log('DB connected')

    const { name, email, password } = await req.json()
    console.log('Body parsed:', { name, email })

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    const exists = await User.findOne({ email })
    if (exists) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 400 })
    }

    const user = new User({ name, email, password })
    await user.save()
    console.log('User created:', user._id)

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    )

    const res = NextResponse.json({
      message: 'Registered',
      user: { id: user._id, name, email }
    })

    res.cookies.set('token', token, {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7,
      path: '/'
    })

    return res

  } catch (err: any) {
    console.error('Register error:', err.message)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}