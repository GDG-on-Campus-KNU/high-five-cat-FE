import { useNavigate } from 'react-router'
import AppShell from '../components/AppShell'
import PageHeader from '../components/PageHeader'

/** 시안이 아직 없는 화면 자리 */
export default function ComingSoonPage({ title, back = false }: { title: string; back?: boolean }) {
  const navigate = useNavigate()
  return (
    <AppShell withNav>
      <PageHeader title={title} onBack={back ? () => navigate(-1) : undefined} />
      <p className="coming-soon t-body">준비 중인 화면이에요</p>
    </AppShell>
  )
}
