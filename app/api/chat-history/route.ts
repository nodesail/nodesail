import { NextRequest, NextResponse } from 'next/server'
import { getRedisClient } from '@/lib/redis'

const CHAT_HISTORY_TTL = 60 * 60 * 24 * 7 // 7 days in seconds

// GET - Load chat history from Redis
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      )
    }

    const redis = await getRedisClient()
    if (!redis) {
      console.warn('Redis not available, returning empty history')
      return NextResponse.json({
        sessionExists: false,
        messages: []
      })
    }

    const key = `chat:history:${sessionId}`
    const data = await redis.get(key)

    if (!data) {
      return NextResponse.json({
        sessionExists: false,
        messages: []
      })
    }

    const messages = JSON.parse(data)
    return NextResponse.json({
      sessionExists: true,
      messages
    })
  } catch (error) {
    console.error('Error loading chat history:', error)
    return NextResponse.json(
      { error: 'Failed to load chat history' },
      { status: 500 }
    )
  }
}

// POST - Save chat history to Redis
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { sessionId, messages } = body

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      )
    }

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      )
    }

    const redis = await getRedisClient()
    if (!redis) {
      console.warn('Redis not available, skipping history save')
      return NextResponse.json({ success: true, cached: false })
    }

    const key = `chat:history:${sessionId}`
    await redis.setex(key, CHAT_HISTORY_TTL, JSON.stringify(messages))

    return NextResponse.json({ success: true, cached: true })
  } catch (error) {
    console.error('Error saving chat history:', error)
    return NextResponse.json(
      { error: 'Failed to save chat history' },
      { status: 500 }
    )
  }
}

// DELETE - Clear chat history from Redis
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sessionId = searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      )
    }

    const redis = await getRedisClient()
    if (!redis) {
      console.warn('Redis not available, skipping history deletion')
      return NextResponse.json({ success: true, deleted: false })
    }

    const key = `chat:history:${sessionId}`
    await redis.del(key)

    return NextResponse.json({ success: true, deleted: true })
  } catch (error) {
    console.error('Error deleting chat history:', error)
    return NextResponse.json(
      { error: 'Failed to delete chat history' },
      { status: 500 }
    )
  }
}
