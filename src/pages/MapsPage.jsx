import PublicNavbar from '../components/PublicNavbar'
import MapNavigator from '../components/MapNavigator'

export default function MapsPage() {
  return (
    <div className="flex h-screen min-h-0 flex-col overflow-hidden">
      <PublicNavbar />
      <MapNavigator />
    </div>
  )
}
