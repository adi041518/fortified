import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { truckApi } from '../../services/api'
import { useSelector } from 'react-redux'
import { RootState } from '../../features/store'
import { 
  Truck, Plus, MapPin, Shield, Weight, Edit, 
  Trash2, Loader, AlertCircle, CheckCircle, 
  Navigation, RefreshCw, Clock 
} from 'lucide-react'

const TrucksPage = () => {
  const [showRegisterForm, setShowRegisterForm] = useState(false)
  const [editingTruck, setEditingTruck] = useState<any>(null)
  const [locationUpdate, setLocationUpdate] = useState<{ [key: string]: boolean }>({})
  const queryClient = useQueryClient()
  const { user } = useSelector((state: RootState) => state.auth)

  // Form state
  const [formData, setFormData] = useState({
    registration_number: '',
    truck_type: 'open',
    capacity_tons: ''
  })

  // Location update state
  const [locationData, setLocationData] = useState({
    latitude: '',
    longitude: ''
  })

  // Fetch my trucks
  const { data: trucksData, isLoading: trucksLoading } = useQuery({
    queryKey: ['my-trucks'],
    queryFn: () => truckApi.getMyTrucks(),
  })

  // Register truck mutation
  const registerMutation = useMutation({
    mutationFn: (data: any) => truckApi.register(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-trucks'] })
      setShowRegisterForm(false)
      resetForm()
    }
  })

  // Update location mutation
  const updateLocationMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      truckApi.updateLocation(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-trucks'] })
    }
  })

  // Update status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      truckApi.updateStatus(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-trucks'] })
    }
  })

  const resetForm = () => {
    setFormData({
      registration_number: '',
      truck_type: 'open',
      capacity_tons: ''
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const formattedData = {
      ...formData,
      capacity_tons: parseFloat(formData.capacity_tons)
    }

    registerMutation.mutate(formattedData)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleLocationUpdate = async (truckId: string) => {
    if (!locationData.latitude || !locationData.longitude) {
      alert('Please enter both latitude and longitude')
      return
    }

    const data = {
      latitude: parseFloat(locationData.latitude),
      longitude: parseFloat(locationData.longitude)
    }

    try {
      await updateLocationMutation.mutateAsync({ id: truckId, data })
      setLocationUpdate({ ...locationUpdate, [truckId]: false })
      setLocationData({ latitude: '', longitude: '' })
    } catch (error) {
      console.error('Failed to update location:', error)
    }
  }

  const handleStatusUpdate = async (truckId: string, newStatus: string) => {
    try {
      await updateStatusMutation.mutateAsync({ id: truckId, status: newStatus })
    } catch (error) {
      console.error('Failed to update status:', error)
    }
  }

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationData({
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString()
          })
        },
        (error) => {
          console.error('Error getting location:', error)
          alert('Failed to get current location. Please enter manually.')
        }
      )
    } else {
      alert('Geolocation is not supported by your browser')
    }
  }

  const truckTypes = [
    { value: 'open', label: 'Open Truck' },
    { value: 'container', label: 'Container Truck' },
    { value: 'tanker', label: 'Tanker Truck' },
    { value: 'trailer', label: 'Trailer' },
    { value: 'tipper', label: 'Tipper Truck' },
    { value: 'refrigerated', label: 'Refrigerated Truck' }
  ]

  const statusOptions = [
    { value: 'available', label: 'Available', color: 'bg-green-100 text-green-800' },
    { value: 'on_trip', label: 'On Trip', color: 'bg-blue-100 text-blue-800' },
    { value: 'inactive', label: 'Inactive', color: 'bg-gray-100 text-gray-800' }
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Truck Management</h1>
          <p className="text-gray-600 mt-2">
            Manage your fleet, update locations, and track vehicle status
          </p>
        </div>
        
        <button
          onClick={() => setShowRegisterForm(true)}
          className="mt-4 md:mt-0 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Register New Truck
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Truck className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Trucks</p>
              <p className="text-2xl font-bold text-gray-900">
                {trucksData?.data?.length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <Clock className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Available</p>
              <p className="text-2xl font-bold text-gray-900">
                {trucksData?.data?.filter((t: any) => t.status === 'available').length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center">
            <div className="bg-orange-100 p-3 rounded-lg">
              <Weight className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Capacity</p>
              <p className="text-2xl font-bold text-gray-900">
                {trucksData?.data?.reduce((sum: number, t: any) => sum + t.capacity_tons, 0) || 0} tons
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Register Truck Modal */}
      {showRegisterForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Register New Truck</h2>
                <button
                  onClick={() => setShowRegisterForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              {registerMutation.error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-start">
                  <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{registerMutation.error.message}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Registration Number *
                  </label>
                  <input
                    type="text"
                    name="registration_number"
                    value={formData.registration_number}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., MH12AB1234"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Truck Type *
                  </label>
                  <select
                    name="truck_type"
                    value={formData.truck_type}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {truckTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Capacity (tons) *
                  </label>
                  <input
                    type="number"
                    name="capacity_tons"
                    value={formData.capacity_tons}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.1"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., 20.5"
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowRegisterForm(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={registerMutation.isPending}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {registerMutation.isPending ? (
                    <>
                      <Loader className="h-4 w-4 mr-2 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    'Register Truck'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Trucks List */}
      <div className="bg-white rounded-xl shadow">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">My Truck Fleet</h2>
        </div>

        <div className="p-6">
          {trucksLoading ? (
            <div className="flex justify-center py-12">
              <Loader className="h-8 w-8 text-blue-600 animate-spin" />
            </div>
          ) : trucksData?.data?.length > 0 ? (
            <div className="space-y-6">
              {trucksData.data.map((truck: any) => (
                <div key={truck.id} className="border rounded-lg p-6 hover:bg-gray-50">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-start space-x-4">
                        <div className="bg-blue-100 p-3 rounded-lg">
                          <Truck className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-bold text-gray-900">{truck.registration_number}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              statusOptions.find(s => s.value === truck.status)?.color || 'bg-gray-100 text-gray-800'
                            }`}>
                              {statusOptions.find(s => s.value === truck.status)?.label || truck.status}
                            </span>
                            {truck.verified && (
                              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium flex items-center">
                                <Shield className="h-3 w-3 mr-1" />
                                Verified
                              </span>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="flex items-center text-sm text-gray-600">
                              <Truck className="h-4 w-4 mr-2 text-gray-400" />
                              <span className="capitalize">{truck.truck_type.replace('_', ' ')}</span>
                            </div>
                            
                            <div className="flex items-center text-sm text-gray-600">
                              <Weight className="h-4 w-4 mr-2 text-gray-400" />
                              <span>{truck.capacity_tons} tons capacity</span>
                            </div>
                            
                            <div className="flex items-center text-sm text-gray-600">
                              <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                              <span>Last location: {truck.current_location?.coordinates ? `${truck.current_location.coordinates[1].toFixed(4)}, ${truck.current_location.coordinates[0].toFixed(4)}` : 'Not set'}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4 lg:mt-0 lg:ml-4">
                      <div className="flex flex-col space-y-2">
                        {/* Status Update Dropdown */}
                        <select
                          value={truck.status}
                          onChange={(e) => handleStatusUpdate(truck.id, e.target.value)}
                          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          disabled={updateStatusMutation.isPending}
                        >
                          {statusOptions.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                        
                        {/* Location Update Button */}
                        <button
                          onClick={() => setLocationUpdate({ ...locationUpdate, [truck.id]: !locationUpdate[truck.id] })}
                          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 flex items-center justify-center"
                        >
                          <MapPin className="h-4 w-4 mr-2" />
                          {locationUpdate[truck.id] ? 'Cancel Update' : 'Update Location'}
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Location Update Form */}
                  {locationUpdate[truck.id] && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex flex-col md:flex-row md:items-end space-y-4 md:space-y-0 md:space-x-4">
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Latitude
                            </label>
                            <input
                              type="number"
                              value={locationData.latitude}
                              onChange={(e) => setLocationData({ ...locationData, latitude: e.target.value })}
                              step="any"
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., 19.9975"
                            />
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Longitude
                            </label>
                            <input
                              type="number"
                              value={locationData.longitude}
                              onChange={(e) => setLocationData({ ...locationData, longitude: e.target.value })}
                              step="any"
                              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="e.g., 73.7898"
                            />
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <button
                            onClick={getCurrentLocation}
                            className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg text-sm hover:bg-blue-200 flex items-center"
                            title="Get current location"
                          >
                            <Navigation className="h-4 w-4 mr-2" />
                            Current
                          </button>
                          
                          <button
                            onClick={() => handleLocationUpdate(truck.id)}
                            disabled={updateLocationMutation.isPending}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                          >
                            {updateLocationMutation.isPending ? (
                              <Loader className="h-4 w-4 animate-spin" />
                            ) : (
                              <>
                                <MapPin className="h-4 w-4 mr-2" />
                                Update
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Truck className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No trucks registered yet</h3>
              <p className="text-gray-600 mb-4">Register your first truck to get started</p>
              <button
                onClick={() => setShowRegisterForm(true)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Register Your First Truck
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TrucksPage