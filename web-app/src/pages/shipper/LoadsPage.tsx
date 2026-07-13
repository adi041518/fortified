import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { loadApi } from '../../services/api'
import { useSelector } from 'react-redux'
import { RootState } from '../../features/store'
import { 
  Plus, Package, MapPin, Calendar, Truck, Search, Filter, 
  DollarSign, Loader, AlertCircle, CheckCircle 
} from 'lucide-react'

const LoadsPage = () => {
  const [activeTab, setActiveTab] = useState<'active' | 'my' | 'post'>('active')
  const [showPostForm, setShowPostForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const queryClient = useQueryClient()
  const { user } = useSelector((state: RootState) => state.auth)

  // Form state
  const [formData, setFormData] = useState({
    cargo_type: '',
    weight_tons: '',
    price_offered: '',
    pickup_date: '',
    origin_address: '',
    origin_latitude: '',
    origin_longitude: '',
    destination_address: '',
    destination_latitude: '',
    destination_longitude: ''
  })

  // Fetch active loads
  const { data: activeLoads, isLoading: activeLoading } = useQuery({
    queryKey: ['active-loads'],
    queryFn: () => loadApi.getActive(),
  })

  // Fetch my loads
  const { data: myLoads, isLoading: myLoading } = useQuery({
    queryKey: ['my-loads'],
    queryFn: () => loadApi.getMy(),
    enabled: activeTab === 'my'
  })

  // Post load mutation
  const postMutation = useMutation({
    mutationFn: (data: any) => loadApi.post(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['active-loads'] })
      queryClient.invalidateQueries({ queryKey: ['my-loads'] })
      setShowPostForm(false)
      resetForm()
    }
  })

  const resetForm = () => {
    setFormData({
      cargo_type: '',
      weight_tons: '',
      price_offered: '',
      pickup_date: '',
      origin_address: '',
      origin_latitude: '',
      origin_longitude: '',
      destination_address: '',
      destination_latitude: '',
      destination_longitude: ''
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const formattedData = {
      ...formData,
      weight_tons: parseFloat(formData.weight_tons),
      price_offered: parseFloat(formData.price_offered),
      pickup_date: new Date(formData.pickup_date).toISOString(),
      origin_latitude: parseFloat(formData.origin_latitude),
      origin_longitude: parseFloat(formData.origin_longitude),
      destination_latitude: parseFloat(formData.destination_latitude),
      destination_longitude: parseFloat(formFloat(formData.destination_longitude))
    }

    postMutation.mutate(formattedData)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const filteredActiveLoads = activeLoads?.data?.filter((load: any) => {
    const matchesSearch = searchTerm === '' || 
      load.cargo_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      load.origin.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      load.destination.address.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = filterType === 'all' || load.cargo_type === filterType
    
    return matchesSearch && matchesFilter
  })

  const cargoTypes = [
    'General Goods',
    'Agricultural Products',
    'Construction Material',
    'Industrial Goods',
    'Perishable Items',
    'Liquid Bulk',
    'Dry Bulk',
    'Container'
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Load Management</h1>
          <p className="text-gray-600 mt-2">
            {user?.role === 'shipper' 
              ? 'Post, manage, and track your shipments'
              : 'Browse and match with available loads'}
          </p>
        </div>
        
        {user?.role === 'shipper' && (
          <button
            onClick={() => setShowPostForm(true)}
            className="mt-4 md:mt-0 bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center"
          >
            <Plus className="h-5 w-5 mr-2" />
            Post New Load
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('active')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'active'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Package className="h-5 w-5 inline mr-2" />
            Available Loads
            {activeLoads?.data && (
              <span className="ml-2 bg-gray-100 text-gray-800 px-2 py-0.5 rounded-full text-xs">
                {activeLoads.data.length}
              </span>
            )}
          </button>
          
          {user?.role === 'shipper' && (
            <button
              onClick={() => setActiveTab('my')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'my'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Truck className="h-5 w-5 inline mr-2" />
              My Loads
              {myLoads?.data && (
                <span className="ml-2 bg-gray-100 text-gray-800 px-2 py-0.5 rounded-full text-xs">
                  {myLoads.data.length}
                </span>
              )}
            </button>
          )}
        </nav>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search loads by cargo type or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <Filter className="h-5 w-5 text-gray-400 mr-2" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                {cargoTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Post Load Modal */}
      {showPostForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Post New Load</h2>
                <button
                  onClick={() => setShowPostForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              {postMutation.error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-start">
                  <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{postMutation.error.message}</span>
                </div>
              )}

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cargo Type *
                    </label>
                    <select
                      name="cargo_type"
                      value={formData.cargo_type}
                      onChange={handleChange}
                      required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select cargo type</option>
                      {cargoTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Weight (tons) *
                    </label>
                    <input
                      type="number"
                      name="weight_tons"
                      value={formData.weight_tons}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.1"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 20.5"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Price Offered (₹) *
                    </label>
                    <input
                      type="number"
                      name="price_offered"
                      value={formData.price_offered}
                      onChange={handleChange}
                      required
                      min="0"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 25000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pickup Date *
                    </label>
                    <input
                      type="datetime-local"
                      name="pickup_date"
                      value={formData.pickup_date}
                      onChange={handleChange}
                      required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    Origin Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Address *
                      </label>
                      <textarea
                        name="origin_address"
                        value={formData.origin_address}
                        onChange={handleChange}
                        required
                        rows={2}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter complete address"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Latitude *
                      </label>
                      <input
                        type="number"
                        name="origin_latitude"
                        value={formData.origin_latitude}
                        onChange={handleChange}
                        required
                        step="any"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 19.9975"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Longitude *
                      </label>
                      <input
                        type="number"
                        name="origin_longitude"
                        value={formData.origin_longitude}
                        onChange={handleChange}
                        required
                        step="any"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 73.7898"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    Destination Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Address *
                      </label>
                      <textarea
                        name="destination_address"
                        value={formData.destination_address}
                        onChange={handleChange}
                        required
                        rows={2}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter complete address"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Latitude *
                      </label>
                      <input
                        type="number"
                        name="destination_latitude"
                        value={formData.destination_latitude}
                        onChange={handleChange}
                        required
                        step="any"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 18.5204"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Longitude *
                      </label>
                      <input
                        type="number"
                        name="destination_longitude"
                        value={formData.destination_longitude}
                        onChange={handleChange}
                        required
                        step="any"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="e.g., 73.8567"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowPostForm(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postMutation.isPending}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {postMutation.isPending ? (
                    <>
                      <Loader className="h-4 w-4 mr-2 animate-spin" />
                      Posting...
                    </>
                  ) : (
                    'Post Load'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="space-y-6">
        {activeTab === 'active' && (
          <>
            {activeLoading ? (
              <div className="flex justify-center py-12">
                <Loader className="h-8 w-8 text-blue-600 animate-spin" />
              </div>
            ) : filteredActiveLoads?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredActiveLoads.map((load: any) => (
                  <div key={load.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full mb-2">
                            {load.cargo_type}
                          </span>
                          <h3 className="font-bold text-gray-900">{load.weight_tons} tons</h3>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-gray-900">₹{load.price_offered.toLocaleString()}</div>
                          <div className="text-sm text-gray-600">Price Offered</div>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-start">
                          <MapPin className="h-5 w-5 text-gray-400 mr-2 mt-0.5" />
                          <div>
                            <div className="font-medium text-gray-900">From</div>
                            <div className="text-sm text-gray-600">{load.origin.address}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-start">
                          <MapPin className="h-5 w-5 text-gray-400 mr-2 mt-0.5" />
                          <div>
                            <div className="font-medium text-gray-900">To</div>
                            <div className="text-sm text-gray-600">{load.destination.address}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center">
                          <Calendar className="h-5 w-5 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-600">
                            Pickup: {new Date(load.pickup_date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <div className="flex justify-between items-center">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            load.status === 'posted' ? 'bg-green-100 text-green-800' :
                            load.status === 'matched' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {load.status.charAt(0).toUpperCase() + load.status.slice(1)}
                          </span>
                          
                          <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                            View Details →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-xl shadow">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No loads available</h3>
                <p className="text-gray-600">No loads match your current search criteria</p>
              </div>
            )}
          </>
        )}

        {activeTab === 'my' && (
          <>
            {myLoading ? (
              <div className="flex justify-center py-12">
                <Loader className="h-8 w-8 text-blue-600 animate-spin" />
              </div>
            ) : myLoads?.data?.length > 0 ? (
              <div className="space-y-4">
                {myLoads.data.map((load: any) => (
                  <div key={load.id} className="bg-white rounded-xl shadow p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-start space-x-4">
                          <div className="bg-blue-100 p-3 rounded-lg">
                            <Package className="h-6 w-6 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="font-bold text-gray-900">{load.cargo_type}</h3>
                              <span className="text-sm font-medium bg-gray-100 text-gray-800 px-2 py-0.5 rounded">
                                {load.weight_tons} tons
                              </span>
                            </div>
                            <div className="flex items-center text-sm text-gray-600 space-x-4">
                              <span className="flex items-center">
                                <MapPin className="h-4 w-4 mr-1" />
                                {load.origin.address.split(',')[0]}
                              </span>
                              <span>→</span>
                              <span className="flex items-center">
                                <MapPin className="h-4 w-4 mr-1" />
                                {load.destination.address.split(',')[0]}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-4 md:mt-0 md:text-right">
                        <div className="text-2xl font-bold text-gray-900">₹{load.price_offered.toLocaleString()}</div>
                        <div className="text-sm text-gray-600 mt-1">
                          <Calendar className="h-4 w-4 inline mr-1" />
                          Pickup: {new Date(load.pickup_date).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="flex flex-wrap gap-2">
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                          View Matches
                        </button>
                        <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50">
                          Edit Load
                        </button>
                        <button className="px-4 py-2 border border-red-300 text-red-600 rounded-lg text-sm hover:bg-red-50">
                          Cancel Load
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-xl shadow">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No loads posted yet</h3>
                <p className="text-gray-600 mb-4">Post your first load to get started</p>
                <button
                  onClick={() => setShowPostForm(true)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                >
                  Post Your First Load
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default LoadsPage