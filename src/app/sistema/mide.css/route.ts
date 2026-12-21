import { toolkit } from '../../../sistema/stylesheet'

export const dynamic = 'force-static'

export function GET() {
  return new Response(toolkit, { headers: { 'Content-Type': 'text/css; charset=utf-8' } })
}
