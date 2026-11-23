import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { JobPage } from './pages/JobPage'
import { NotFound } from './pages/NotFound'
import { localeFromPath, resolveRoute } from './content'

export function App({ pathname }: { pathname: string }) {
  const route = resolveRoute(pathname)
  const l = route?.locale ?? localeFromPath(pathname)
  return (
    <Layout l={l} route={route}>
      {!route ? <NotFound l={l} /> : route.page === 'job' ? <JobPage l={l} slug={route.slug!} /> : <Home l={l} />}
    </Layout>
  )
}
