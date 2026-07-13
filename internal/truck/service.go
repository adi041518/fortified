package truck

import (
	"context"
	"errors"

	"github.com/adityakadambala/fortified/internal/model"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Service interface {
	RegisterTruck(ctx context.Context, ownerIDStr, regNum, truckType string, capacity float64) (*model.Truck, error)
	UpdateLocation(ctx context.Context, ownerIDStr, truckIDStr string, lon, lat float64) (*model.Truck, error)
	UpdateStatus(ctx context.Context, ownerIDStr, truckIDStr, status string) (*model.Truck, error)
	GetMyTrucks(ctx context.Context, ownerIDStr string) ([]model.Truck, error)
}

type service struct {
	repo Repository
}

func NewService(repo Repository) Service {
	return &service{repo: repo}
}

func (s *service) RegisterTruck(ctx context.Context, ownerIDStr, regNum, truckType string, capacity float64) (*model.Truck, error) {
	ownerID, err := primitive.ObjectIDFromHex(ownerIDStr)
	if err != nil {
		return nil, errors.New("invalid owner ID")
	}

	// Check if already registered
	existing, _ := s.repo.GetByRegistrationNumber(ctx, regNum)
	if existing != nil {
		return nil, errors.New("truck with this registration number already registered")
	}

	truck := &model.Truck{
		OwnerID:            ownerID,
		RegistrationNumber: regNum,
		TruckType:          truckType,
		CapacityTons:       capacity,
		Status:             "available",
		CurrentLocation: model.GeoPoint{
			Type:        "Point",
			Coordinates: []float64{0.0, 0.0}, // default initial coordinates
		},
		Verified: false,
	}

	err = s.repo.Create(ctx, truck)
	if err != nil {
		return nil, err
	}

	return truck, nil
}

func (s *service) UpdateLocation(ctx context.Context, ownerIDStr, truckIDStr string, lon, lat float64) (*model.Truck, error) {
	truckID, err := primitive.ObjectIDFromHex(truckIDStr)
	if err != nil {
		return nil, errors.New("invalid truck ID")
	}

	truck, err := s.repo.GetByID(ctx, truckID)
	if err != nil {
		return nil, errors.New("truck not found")
	}

	// Verify owner
	if truck.OwnerID.Hex() != ownerIDStr {
		return nil, errors.New("not authorized: you are not the owner of this truck")
	}

	// Update coordinates
	truck.CurrentLocation.Type = "Point"
	truck.CurrentLocation.Coordinates = []float64{lon, lat}

	err = s.repo.Update(ctx, truck)
	if err != nil {
		return nil, err
	}

	return truck, nil
}

func (s *service) UpdateStatus(ctx context.Context, ownerIDStr, truckIDStr, status string) (*model.Truck, error) {
	if status != "available" && status != "on_trip" && status != "inactive" {
		return nil, errors.New("invalid status: must be available, on_trip, or inactive")
	}

	truckID, err := primitive.ObjectIDFromHex(truckIDStr)
	if err != nil {
		return nil, errors.New("invalid truck ID")
	}

	truck, err := s.repo.GetByID(ctx, truckID)
	if err != nil {
		return nil, errors.New("truck not found")
	}

	if truck.OwnerID.Hex() != ownerIDStr {
		return nil, errors.New("not authorized: you are not the owner of this truck")
	}

	truck.Status = status
	err = s.repo.Update(ctx, truck)
	if err != nil {
		return nil, err
	}

	return truck, nil
}

func (s *service) GetMyTrucks(ctx context.Context, ownerIDStr string) ([]model.Truck, error) {
	ownerID, err := primitive.ObjectIDFromHex(ownerIDStr)
	if err != nil {
		return nil, errors.New("invalid owner ID")
	}

	return s.repo.GetByOwner(ctx, ownerID)
}
