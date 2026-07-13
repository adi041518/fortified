package model

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// GeoPoint represents a GeoJSON Point
type GeoPoint struct {
	Type        string    `json:"type" bson:"type"`               // Must be "Point"
	Coordinates []float64 `json:"coordinates" bson:"coordinates"` // [longitude, latitude]
}

// LoadLocation represents location for loads including address string
type LoadLocation struct {
	Type        string    `json:"type" bson:"type"`               // Must be "Point"
	Coordinates []float64 `json:"coordinates" bson:"coordinates"` // [longitude, latitude]
	Address     string    `json:"address" bson:"address"`
}

// KYC details for a user
type KYC struct {
	AadhaarVerified bool     `json:"aadhaar_verified" bson:"aadhaar_verified"`
	PanVerified     bool     `json:"pan_verified" bson:"pan_verified"`
	GSTNumber       string   `json:"gst_number" bson:"gst_number"`
	Documents       []string `json:"documents" bson:"documents"`
}

// User model
type User struct {
	ID            primitive.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
	Role          string             `json:"role" bson:"role"` // "shipper" | "truck_owner" | "driver" | "broker" | "admin"
	Name          string             `json:"name" bson:"name"`
	Phone         string             `json:"phone" bson:"phone"` // indexed, unique
	Password      string             `json:"-" bson:"password"`  // hashed password for auth
	LanguagePref  string             `json:"language_pref" bson:"language_pref"`
	KYC           KYC                `json:"kyc" bson:"kyc"`
	RatingAvg     float64            `json:"rating_avg" bson:"rating_avg"`
	CreatedAt     time.Time          `json:"created_at" bson:"created_at"`
	RegionCluster string             `json:"region_cluster" bson:"region_cluster"`
}

// Truck model
type Truck struct {
	ID                 primitive.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
	OwnerID            primitive.ObjectID `json:"owner_id" bson:"owner_id"` // ref users
	RegistrationNumber string             `json:"registration_number" bson:"registration_number"`
	TruckType          string             `json:"truck_type" bson:"truck_type"` // e.g. open, container, tanker
	CapacityTons       float64            `json:"capacity_tons" bson:"capacity_tons"`
	CurrentLocation    GeoPoint           `json:"current_location" bson:"current_location"` // 2dsphere index
	Status             string             `json:"status" bson:"status"`                     // "available" | "on_trip" | "inactive"
	Verified           bool               `json:"verified" bson:"verified"`
}

// Load model
type Load struct {
	ID           primitive.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
	ShipperID    primitive.ObjectID `json:"shipper_id" bson:"shipper_id"`
	Origin       LoadLocation       `json:"origin" bson:"origin"`           // 2dsphere index
	Destination  LoadLocation       `json:"destination" bson:"destination"` // 2dsphere index
	CargoType    string             `json:"cargo_type" bson:"cargo_type"`
	WeightTons   float64            `json:"weight_tons" bson:"weight_tons"`
	PriceOffered float64            `json:"price_offered" bson:"price_offered"`
	PickupDate   time.Time          `json:"pickup_date" bson:"pickup_date"`
	Status       string             `json:"status" bson:"status"` // "posted" | "matched" | "booked" | "expired"
}

// TimelineEvent represents state changes in booking lifecycle
type TimelineEvent struct {
	Status    string    `json:"status" bson:"status"`
	Timestamp time.Time `json:"timestamp" bson:"timestamp"`
}

// Booking model
type Booking struct {
	ID            primitive.ObjectID  `json:"id,omitempty" bson:"_id,omitempty"`
	LoadID        primitive.ObjectID  `json:"load_id" bson:"load_id"`
	TruckID       primitive.ObjectID  `json:"truck_id" bson:"truck_id"`
	DriverID      primitive.ObjectID  `json:"driver_id" bson:"driver_id"`
	BrokerID      *primitive.ObjectID `json:"broker_id,omitempty" bson:"broker_id,omitempty"`
	FinalPrice    float64             `json:"final_price" bson:"final_price"`
	CommissionPct float64             `json:"commission_pct" bson:"commission_pct"`
	Status        string              `json:"status" bson:"status"` // "confirmed" | "in_transit" | "delivered" | "cancelled" | "disputed"
	Timeline      []TimelineEvent     `json:"timeline" bson:"timeline"`
}

// GPSPing represents an individual coordinate track
type GPSPing struct {
	Coordinates []float64 `json:"coordinates" bson:"coordinates"` // [longitude, latitude]
	Timestamp   time.Time `json:"timestamp" bson:"timestamp"`
	Speed       float64   `json:"speed" bson:"speed"`
}

// EPOD represents Electronic Proof of Delivery
type EPOD struct {
	PhotoURL    string    `json:"photo_url" bson:"photo_url"`
	SignatureURL string    `json:"signature_url" bson:"signature_url"`
	DeliveredAt  time.Time `json:"delivered_at" bson:"delivered_at"`
}

// Trip model
type Trip struct {
	ID        primitive.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
	BookingID primitive.ObjectID `json:"booking_id" bson:"booking_id"`
	GPSPings  []GPSPing          `json:"gps_pings" bson:"gps_pings"`
	EPOD      EPOD               `json:"epod" bson:"epod"`
}

// Payment model
type Payment struct {
	ID                 primitive.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
	BookingID          primitive.ObjectID `json:"booking_id" bson:"booking_id"`
	Amount             float64            `json:"amount" bson:"amount"`
	CommissionDeducted float64            `json:"commission_deducted" bson:"commission_deducted"`
	EscrowStatus       string             `json:"escrow_status" bson:"escrow_status"` // "held" | "released" | "disputed"
	PayoutType         string             `json:"payout_type" bson:"payout_type"`     // "standard" | "fast_settlement"
	GatewayRef         string             `json:"gateway_ref" bson:"gateway_ref"`
	InvoiceURL         string             `json:"invoice_url" bson:"invoice_url"`
	EWayBillNumber     string             `json:"eway_bill_number" bson:"eway_bill_number"`
}

// Rating model
type Rating struct {
	ID        primitive.ObjectID `json:"id,omitempty" bson:"_id,omitempty"`
	BookingID primitive.ObjectID `json:"booking_id" bson:"booking_id"`
	RatedBy   primitive.ObjectID `json:"rated_by" bson:"rated_by"`
	RatedUser primitive.ObjectID `json:"rated_user" bson:"rated_user"`
	Stars     int                `json:"stars" bson:"stars"` // 1-5
	Tags      []string           `json:"tags" bson:"tags"`   // e.g. "on_time", "safe_handling"
}
