import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser } from '@/lib/auth/credentials';
import { getAdvisorById } from '@/lib/mock-data/advisors';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Authenticate user
    const advisorId = authenticateUser(email, password);

    if (!advisorId) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Get advisor details
    const advisor = getAdvisorById(advisorId);

    if (!advisor) {
      return NextResponse.json(
        { success: false, error: 'Advisor not found' },
        { status: 404 }
      );
    }

    // Return success with advisor info
    return NextResponse.json({
      success: true,
      advisorId: advisor.faculty_id,
      advisor: {
        id: advisor.faculty_id,
        name: `${advisor.name_first} ${advisor.name_last}`,
        email: advisor.email,
        title: advisor.title,
        department: advisor.department_name,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'An error occurred during login' },
      { status: 500 }
    );
  }
}
