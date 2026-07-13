import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userApi } from '../../services/api'
import { useSelector } from 'react-redux'
import { RootState } from '../../features/store'
import { 
  User, Shield, Phone, MapPin, Globe, CreditCard,
  Edit, Save, X, Loader, AlertCircle, CheckCircle,
  Star, FileText, Camera 
} from 'lucide-react'

const ProfilePage = () => {
  const [isEditing, setIsEditing] = useState(false)
  const [showKYCForm, setShowKYCForm] = useState(false)
  const queryClient = useQueryClient()
  const { user: authUser } = useSelector((state: RootState) => state.auth)

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    language_pref: 'en',
    region_cluster: 'north-india'
  })

  // KYC form state
  const [kycForm, setKycForm] = useState({
    id_type: 'aadhaar',
    id_number: ''
  })

  // Fetch user profile
  const { data: profileData, isLoading: profileLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: () => userApi.getProfile(),
  })

  // Update profile mutation
  const updateMutation = useMutation({
    mutationFn: (data: any) => userApi.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] })
      setIsEditing(false)
    }
  })

  // KYC verification mutation
  const kycMutation = useMutation({
    mutationFn: (data: any) => userApi.verifyKYC(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] })
      setShowKYCForm(false)
      setKycForm({ id_type: 'aadhaar', id_number: '' })
    }
  })

  useEffect(() => {
    if (profileData?.data) {
      setFormData({
        name: profileData.data.name || '',
        language_pref: profileData.data.language_pref || 'en',
        region_cluster: profileData.data.region_cluster || 'north-india'
      })
    }
  }, [profileData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateMutation.mutate(formData)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleKYCSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    kycMutation.mutate(kycForm)
  }

  const handleKYCChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setKycForm({
      ...kycForm,
      [e.target.name]: e.target.value
    })
  }

  const getRoleLabel = (role: string) => {
    const labels: { [key: string]: string } = {
      'shipper': 'Shipper',
      'truck_owner': 'Truck Owner',
      'driver': 'Driver',
      'broker': 'Freight Broker',
      'admin': 'Administrator'
    }
    return labels[role] || role
  }

  const getStatusColor = (verified: boolean) => {
    return verified 
      ? 'bg-green-100 text-green-800'
      : 'bg-yellow-100 text-yellow-800'
  }

  const getStatusIcon = (verified: boolean) => {
    return verified ? CheckCircle : AlertCircle
  }

  const languageOptions = [
    { value: 'en', label: 'English' },
    { value: 'hi', label: 'Hindi' },
    { value: 'te', label: 'Telugu' },
    { value: 'mr', label: 'Marathi' }
  ]

  const regionOptions = [
    { value: 'north-india', label: 'North India' },
    { value: 'south-india', label: 'South India' },
    { value: 'east-india', label: 'East India' },
    { value: 'west-india', label: 'West India' }
  ]

  const kycTypes = [
    { value: 'aadhaar', label: 'Aadhaar Card' },
    { value: 'pan', label: 'PAN Card' },
    { value: 'gst', label: 'GST Number' }
  ]

  if (profileLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader className="h-8 w-8 text-blue-600 animate-spin" />
      </div>
    )
  }

  const profile = profileData?.data || authUser
  const kyc = profile?.kyc || {}

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600 mt-2">
            Manage your account information and verification status
          </p>
        </div>
        
        <div className="mt-4 md:mt-0 flex space-x-4">
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              <Edit className="h-5 w-5 mr-2" />
              Edit Profile
            </button>
          ) : (
            <div className="flex space-x-2">
              <button
                onClick={() => {
                  setIsEditing(false)
                  setFormData({
                    name: profile?.name || '',
                    language_pref: profile?.language_pref || 'en',
                    region_cluster: profile?.region_cluster || 'north-india'
                  })
                }}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                <X className="h-5 w-5 mr-2" />
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={updateMutation.isPending}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {updateMutation.isPending ? (
                  <Loader className="h-5 w-5 mr-2 animate-spin" />
                ) : (
                  <Save className="h-5 w-5 mr-2" />
                )}
                Save Changes
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Profile Info */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Personal Information</h2>
            </div>
            
            <div className="p-6">
              {updateMutation.error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-start">
                  <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{updateMutation.error.message}</span>
                </div>
              )}

              <div className="space-y-6">
                {/* Role Badge */}
                <div className="flex items-center space-x-2">
                  <div className="bg-blue-100 px-3 py-1 rounded-full text-sm font-medium text-blue-800">
                    {getRoleLabel(profile?.role)}
                  </div>
                  <div className="text-sm text-gray-600">
                    Member since {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A'}
                  </div>
                </div>

                {/* Profile Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="h-4 w-4 inline mr-1" />
                      Full Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    ) : (
                      <div className="text-gray-900 font-medium">{profile?.name}</div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="h-4 w-4 inline mr-1" />
                      Phone Number
                    </label>
                    <div className="text-gray-900 font-medium">{profile?.phone}</div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Globe className="h-4 w-4 inline mr-1" />
                      Preferred Language
                    </label>
                    {isEditing ? (
                      <select
                        name="language_pref"
                        value={formData.language_pref}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {languageOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="text-gray-900 font-medium">
                        {languageOptions.find(l => l.value === profile?.language_pref)?.label || 'English'}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="h-4 w-4 inline mr-1" />
                      Operating Region
                    </label>
                    {isEditing ? (
                      <select
                        name="region_cluster"
                        value={formData.region_cluster}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {regionOptions.map(option => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="text-gray-900 font-medium">
                        {regionOptions.find(r => r.value === profile?.region_cluster)?.label || 'North India'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Rating */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Star className="h-4 w-4 inline mr-1" />
                    Rating
                  </label>
                  <div className="flex items-center">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-5 w-5 ${
                            star <= Math.round(profile?.rating_avg || 0)
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="ml-2 text-gray-900 font-medium">
                      {profile?.rating_avg?.toFixed(1) || '0.0'}
                    </span>
                    <span className="ml-2 text-sm text-gray-600">
                      ({profile?.rating_avg ? 'based on reviews' : 'no ratings yet'})
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* KYC Verification */}
          <div className="mt-8 bg-white rounded-xl shadow">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">KYC Verification</h2>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                {/* Aadhaar Verification */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <CreditCard className="h-6 w-6 text-gray-400 mr-3" />
                    <div>
                      <div className="font-medium text-gray-900">Aadhaar Card</div>
                      <div className="text-sm text-gray-600">12-digit unique ID number</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${getStatusColor(kyc.aadhaar_verified)}`}>
                      {kyc.aadhaar_verified ? (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Verified
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Not Verified
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* PAN Verification */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <FileText className="h-6 w-6 text-gray-400 mr-3" />
                    <div>
                      <div className="font-medium text-gray-900">PAN Card</div>
                      <div className="text-sm text-gray-600">Permanent Account Number</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${getStatusColor(kyc.pan_verified)}`}>
                      {kyc.pan_verified ? (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Verified
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Not Verified
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* GST Verification */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center">
                    <Shield className="h-6 w-6 text-gray-400 mr-3" />
                    <div>
                      <div className="font-medium text-gray-900">GST Number</div>
                      <div className="text-sm text-gray-600">Goods and Services Tax</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${getStatusColor(!!kyc.gst_number)}`}>
                      {kyc.gst_number ? (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          {kyc.gst_number.slice(0, 6)}...
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Not Added
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {!(kyc.aadhaar_verified && kyc.pan_verified && kyc.gst_number) && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <button
                    onClick={() => setShowKYCForm(true)}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center justify-center"
                  >
                    <Shield className="h-5 w-5 mr-2" />
                    Complete KYC Verification
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Account Status */}
        <div>
          <div className="bg-white rounded-xl shadow p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Account Status</h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="h-6 w-6 text-green-600 mr-3" />
                  <div>
                    <div className="font-medium text-green-900">Account Active</div>
                    <div className="text-sm text-green-700">All features available</div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center">
                  <Shield className="h-6 w-6 text-blue-600 mr-3" />
                  <div>
                    <div className="font-medium text-blue-900">Verification Level</div>
                    <div className="text-sm text-blue-700">
                      {kyc.aadhaar_verified && kyc.pan_verified ? 'Full' : 'Basic'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center">
                  <Star className="h-6 w-6 text-purple-600 mr-3" />
                  <div>
                    <div className="font-medium text-purple-900">Trust Score</div>
                    <div className="text-sm text-purple-700">
                      {profile?.rating_avg ? `${(profile.rating_avg * 20).toFixed(0)}/100` : 'No ratings yet'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Documents</h3>
            
            {kyc.documents?.length > 0 ? (
              <div className="space-y-3">
                {kyc.documents.map((doc: string, index: number) => (
                  <a
                    key={index}
                    href={doc}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center p-3 border rounded-lg hover:bg-gray-50"
                  >
                    <FileText className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-sm text-gray-700 truncate">
                      Document {index + 1}
                    </span>
                  </a>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600 text-sm">No documents uploaded</p>
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-gray-200">
              <button className="w-full py-2 border border-blue-600 text-blue-600 rounded-lg text-sm hover:bg-blue-50 flex items-center justify-center">
                <Camera className="h-4 w-4 mr-2" />
                Upload Document
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* KYC Modal */}
      {showKYCForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Verify KYC Document</h2>
                <button
                  onClick={() => setShowKYCForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <form onSubmit={handleKYCSubmit} className="p-6">
              {kycMutation.error && (
                <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-start">
                  <AlertCircle className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{kycMutation.error.message}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Document Type
                  </label>
                  <select
                    name="id_type"
                    value={kycForm.id_type}
                    onChange={handleKYCChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {kycTypes.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Document Number
                  </label>
                  <input
                    type="text"
                    name="id_number"
                    value={kycForm.id_number}
                    onChange={handleKYCChange}
                    required
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={
                      kycForm.id_type === 'aadhaar' ? '12-digit Aadhaar number' :
                      kycForm.id_type === 'pan' ? '10-digit PAN number' :
                      '15-digit GST number'
                    }
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> For MVP, any number will be accepted. 
                    In production, this will integrate with official KYC verification APIs.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowKYCForm(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={kycMutation.isPending}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {kycMutation.isPending ? (
                    <>
                      <Loader className="h-4 w-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify Document'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProfilePage