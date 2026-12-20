import { Link } from 'react-router'
import { Reactor } from '@accountant/components/three'
import { Button } from '@accountant/components/ui/primitives'

export default function NotFoundPage() {
  return (
    <div className="grid min-h-[70vh] place-items-center text-center">
      <div className="flex flex-col items-center">
        <Reactor value="404" label="lost" size={200} />
        <h1 className="mt-8 font-display text-4xl font-bold">Bogga lama helin</h1>
        <p className="mt-2 text-muted">The page you are looking for drifted out of orbit.</p>
        <Link to="/accountant/dashboard" className="mt-6"><Button variant="primary">Back to Dashboard</Button></Link>
      </div>
    </div>
  )
}
