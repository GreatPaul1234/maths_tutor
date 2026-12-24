import Layout from '../components/Layout.jsx'
import { Button } from '../components/ui.jsx'

export default function NotFound() {
  return (
    <Layout title="Page not found" tabs={false}>
      <div className="pad stack grow">
        <div className="grow-middle">
          <p className="huge" aria-hidden="true">x = ?</p>
          <h1>We can’t find this page</h1>
          <p>The link may be old or typed wrongly.</p>
        </div>
        <Button to="/">Go to home</Button>
      </div>
    </Layout>
  )
}
