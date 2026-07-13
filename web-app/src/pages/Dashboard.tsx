import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useQuery } from '@tanstack/react-query'
import { RootState } from '../features/store'
import { loadApi, truckApi } from '../services/api'
import { 
  Truck, Package, TrendingUp, Users, Calendar, MapPin, 
  Clock, DollarSign, Loader 
} from 'lucide-react'

const Dashboard = () => {
  const { user } = useSelector((state: RootState) => state.auth)
  const [stats, setStats] = useState({
    activeLoads: 0,
    activeTrucks: 0,
    pendingMatches: 0,
    completedTrips: 0,
    totalRevenue: 0,
    avgRating: 0
  })

  // Fetch active loads
  const { data: loadsData, isLoading: loadsLoading } = useQuery({
    queryKey: ['active-loads'],
    queryFn: () => loadApi.getActive(),
  })

  // Fetch my trucks (if user is truck owner)
  const { data: trucksData, isLoading: trucksLoading } = useQuery({
    queryKey: ['my-trucks'],
    queryFn: () => truckApi.getMyTrucks(),
    enabled: user?.role === 'truck_owner'
  })

  useEffect(() => {
    if (loadsData?.data) {
      setStats(prev => ({
        ...prev,
        activeLoads: loadsData.data.length
      }))
    }

    if (trucksData?.data) {
      const availableTrucks = trucksData.data.filter((truck: any) => truck.status === 'available')
      setStats(prev => ({
        ...prev,
        activeTrucks: availableTrucks.length
      }))
    }
  }, [loadsData, trucksData])

  const getWelcomeMessage = () => {
    const hour = new Date().getHours()
    let greeting = 'Good morning'
    if (hour >= 12 && hour < 18) greeting = 'Good afternoon'
    if (hour >= 18) greeting = 'Good evening'
    
    return `${greeting}, ${user?.name}!`
  }

  const getRoleBasedContent = () => {
    switch (user?.role) {
      case 'shipper':
        return {
          title: 'Shipper Dashboard',
          description: 'Post loads, track shipments, and manage your freight operations.',
          actions: [
            { label: 'Post New Load', href: '/loads?action=post', icon: Package },
            { label: 'View Active Loads', href: '/loads', icon: TrendingUp },
            { label: 'Track Shipments', href: '/loads?tab=tracking', icon: MapPin }
          ]
        }
      case 'truck_owner':
        return {
          title: 'Truck Owner Dashboard',
          description: 'Find loads, manage your fleet, and track earnings.',
          actions: [
            { label: 'Find Available Loads', href: '/loads', icon: Package },
            { label: 'Manage Trucks', href: '/trucks', icon: Truck },
            { label: 'Update Locations', href: '/trucks?action=location', icon: MapPin }
          ]
        }
      case 'broker':
        return {
          title: 'Broker Dashboard',
          description: 'Manage client loads, track commissions, and oversee operations.',
          actions: [
            { label: 'Manage Loads', href: '/loads', icon: Package },
            { label: 'View Clients', href: '#', icon: Users },
            { label: 'Commission Reports', href: '#', icon: DollarSign }
          ]
        }
      default:
        return {
          title: 'Dashboard',
          description: 'Welcome to Fortified Platform',
          actions: []
        }
    }
  }

  const roleContent = getRoleBasedContent()
  const isLoading = loadsLoading || trucksLoading

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">{getWelcomeMessage()}</h1>
        <p className="text-gray-600 mt-2">{roleContent.description}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Loads</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeLoads}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <Truck className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Trucks</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeTrucks}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Pending Matches</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingMatches}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">₹{stats.totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow mb-8">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">Quick Actions</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {roleContent.actions.map((action, index) => (
              <a
                key={index}
                href={action.href}
                className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <action.icon className="h-6 w-6 text-blue-600 mr-3" />
                <span className="font-medium text-gray-900">{action.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Loads */}
        <div className="bg-white rounded-xl shadow">
          <div className="p-6 border-b">
            <h2 className="text-xl font-bold text-gray-900">Recent Loads</h2>
          </div>
          <div className="p-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader className="h-8 w-8 text-blue-600 animate-spin" />
              </div>
            ) : loadsData?.data?.length > 0 ? (
              <div className="space-y-4">
                {loadsData.data.slice(0, 5).map((load: any) => (
                  <div key={load.id} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-900">{load.cargo_type}</h3>
                        <p className="text-sm text-gray-600">
                          {load.origin.address} → {load.destination.address}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-gray-900">₹{load.price_offered.toLocaleString()}</p>
                        <p className="text-sm text-gray-600">{load.weight_tons} tons</p>
                      </div>
                    </div>
                    <div className="flex items-center mt-2 text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>Pickup: {new Date(load.pickup_date).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No recent loads found</p>
              </div>
            )}
          </div>
        </div>

        {/* My Trucks (only for truck owners) */}
        {user?.role === 'truck_owner' && (
          <div className="bg-white rounded-xl shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">My Trucks</h2>
            </div>
            <div className="p-6">
              {trucksLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader className="h-8 w-8 text-blue-600 animate-spin" />
                </div>
              ) : trucksData?.data?.length > 0 ? (
                <div className="space-y-4">
                  {trucksData.data.slice(0, 5).map((truck: any) => (
                    <div key={truck.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium text-gray-900">{truck.registration_number}</h3>
                          <p className="text-sm text-gray-600 capitalize">{truck.truck_type}</p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                          truck.status === 'available' 
                            ? 'bg-green-100 text-green-800'
                            : truck.status === 'on_trip'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {truck.status.replace('_', ' ')}
                        </div>
                      </div>
                      <div className="flex items-center mt-2 text-sm text-gray-500">
                        <Truck className="h-4 w-4 mr-1" />
                        <span>{truck.capacity_tons} tons capacity</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Truck className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No trucks registered yet</p>
                  <a href="/trucks" className="mt-2 inline-block text-blue-600 hover:text-blue-700">
                    Register your first truck →
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard