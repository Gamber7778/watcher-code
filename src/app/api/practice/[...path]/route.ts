import {forwardPractice} from '../../../../lib/practice-proxy';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export async function POST(request: Request, context: {params: Promise<{path: string[]}>}) {
  return forwardPractice(request,(await context.params).path);
}
