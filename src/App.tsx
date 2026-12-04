import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { JobPage } from './pages/JobPage'
import { FuturePage } from './pages/FuturePage'
import { AtlasPage } from './pages/AtlasPage'
import { OccupationPage } from './pages/OccupationPage'
import { EmergingPage } from './pages/EmergingPage'
import { ReportPage } from './pages/ReportPage'
import { NotFound } from './pages/NotFound'
import { OpeningsPage } from './pages/OpeningsPage'
import { EmergingJobPage } from './pages/EmergingJobPage'
import { TreePage } from './pages/TreePage'
import { GuidePage } from './pages/GuidePage'
import { SearchPage } from './pages/SearchPage'
import { localeFromPath, resolveRoute, type LocaleCode, type Route } from './content'

function Page({ route, l }: { route: Route | null; l: LocaleCode }) {
  if (!route) return <NotFound l={l} />
  switch (route.page) {
    case 'job': return <JobPage l={l} slug={route.slug!} />
    case 'future': return <FuturePage l={l} />
    case 'atlas': return <AtlasPage l={l} />
    case 'occupation': return <OccupationPage l={l} id={route.slug!} />
    case 'emerging': return <EmergingPage l={l} />
    case 'report': return <ReportPage l={l} />
    case 'openings': return <OpeningsPage l={l} />
    case 'emergingJob': return <EmergingJobPage l={l} id={route.slug!} />
    case 'tree': return <TreePage l={l} />
    case 'guide': return <GuidePage l={l} id={route.slug!} />
    case 'search': return <SearchPage l={l} />
    default: return <Home l={l} />
  }
}

export function App({ pathname }: { pathname: string }) {
  const route = resolveRoute(pathname)
  const l = route?.locale ?? localeFromPath(pathname)
  return <Layout l={l} route={route}><Page route={route} l={l} /></Layout>
}
