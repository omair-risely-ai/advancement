/**
 * Integration OAuth Callback API
 *
 * GET /api/integrations/callback - Handle OAuth callback from Composio
 */

import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);

    // Composio will redirect here with status parameters
    const status = url.searchParams.get('status');
    const connectedAccountId = url.searchParams.get('connectedAccountId');
    const error = url.searchParams.get('error');

    // Build redirect URL to integrations page
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const redirectUrl = new URL('/integrations', baseUrl);

    if (error) {
      redirectUrl.searchParams.set('error', error);
      redirectUrl.searchParams.set('status', 'error');
    } else if (status === 'success' || connectedAccountId) {
      redirectUrl.searchParams.set('status', 'success');
      if (connectedAccountId) {
        redirectUrl.searchParams.set('connectedAccountId', connectedAccountId);
      }
    } else {
      // Unknown status, treat as cancelled
      redirectUrl.searchParams.set('status', 'cancelled');
    }

    return NextResponse.redirect(redirectUrl.toString());
  } catch (error) {
    console.error('[API] Error handling OAuth callback:', error);

    // Redirect to integrations page with error
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const redirectUrl = new URL('/integrations', baseUrl);
    redirectUrl.searchParams.set('status', 'error');
    redirectUrl.searchParams.set('error', 'callback_failed');

    return NextResponse.redirect(redirectUrl.toString());
  }
}
