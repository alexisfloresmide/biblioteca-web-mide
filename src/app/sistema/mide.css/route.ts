import { fontFaces } from '../../../sistema/foundations'
import { toolkit } from '../../../sistema/stylesheet'

export const dynamic = 'force-static'

export function GET() {
  return new Response(fontFaces() + '\n\n' + toolkit, { headers: { 'Content-Type': 'text/css; charset=utf-8' } })
}
