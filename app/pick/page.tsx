import PickClient from './PickClient'
import PickShell from './PickShell'

// Server component. The wizard reads the URL, so it can only render in the browser;
// PickShell is the server-rendered HTML that crawlers (and slow connections) see first.
export default function PickPage() {
  return <PickClient fallback={<PickShell />} />
}
