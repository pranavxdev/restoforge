import StaffNavbar from '../components/StaffNavbar'
import MapNavigator from '../components/MapNavigator'

export default function StaffMapsPage() {
  return (
    <div className="flex h-screen min-h-0 flex-col overflow-hidden">
      <StaffNavbar />
      <MapNavigator />
    </div>
  )
}
