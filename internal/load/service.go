package load

import (
	"context"
	"errors"
	"time"

	"github.com/adityakadambala/fortified/internal/model"
	"github.com/adityakadambala/fortified/internal/truck"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Service interface {
	PostLoad(ctx context.Context, shipperIDStr string, cargoType string, weight float64, price float64, pickupDate time.Time, originAddress string, originLon, originLat float64, destAddress string, destLon, destLat float64) (*model.Load, error)
	GetActiveLoads(ctx context.Context) ([]model.Load, error)
	GetMyLoads(ctx context.Context, shipperIDStr string) ([]model.Load, error)
	GetMatchesForLoad(ctx context.Context, loadIDStr string, maxDistanceMeters float64) ([]model.Truck, error)
}

type service struct {
	repo      Repository
	truckRepo truck.Repository
}

func NewService(repo Repository, truckRepo truck.Repository) Service {
	return &service{
		repo:      repo,
		truckRepo: truckRepo,
	}
}

func (s *service) PostLoad(ctx context.Context, shipperIDStr string, cargoType string, weight float64, price float64, pickupDate time.Time, originAddress string, originLon, originLat float64, destAddress string, destLon, destLat float64) (*model.Load, error) {
	shipperID, err := primitive.ObjectIDFromHex(shipperIDStr)
	if err != nil {
		return nil, errors.New("invalid shipper ID")
	}

	load := &model.Load{
		ShipperID: shipperID,
		Origin: model.LoadLocation{
			Type:        "Point",
			Coordinates: []float64{originLon, originLat},
			Address:     originAddress,
		},
		Destination: model.LoadLocation{
			Type:        "Point",
			Coordinates: []float64{destLon, destLat},
			Address:     destAddress,
		},
		CargoType:    cargoType,
		WeightTons:   weight,
		PriceOffered: price,
		PickupDate:   pickupDate,
		Status:       "posted",
	}

	err = s.repo.Create(ctx, load)
	if err != nil {
		return nil, err
	}

	return load, nil
}

func (s *service) GetActiveLoads(ctx context.Context) ([]model.Load, error) {
	return s.repo.GetActive(ctx)
}

func (s *service) GetMyLoads(ctx context.Context, shipperIDStr string) ([]model.Load, error) {
	shipperID, err := primitive.ObjectIDFromHex(shipperIDStr)
	if err != nil {
		return nil, errors.New("invalid shipper ID")
	}
	return s.repo.GetByShipper(ctx, shipperID)
}

func (s *service) GetMatchesForLoad(ctx context.Context, loadIDStr string, maxDistanceMeters float64) ([]model.Truck, error) {
	loadID, err := primitive.ObjectIDFromHex(loadIDStr)
	if err != nil {
		return nil, errors.New("invalid load ID")
	}

	load, err := s.repo.GetByID(ctx, loadID)
	if err != nil {
		return nil, errors.New("load not found")
	}

	lon := load.Origin.Coordinates[0]
	lat := load.Origin.Coordinates[1]

	// 1. Geo-query nearby available trucks (default 50km)
	if maxDistanceMeters == 0 {
		maxDistanceMeters = 50000
	}

	trucks, err := s.truckRepo.FindAvailableNear(ctx, lon, lat, maxDistanceMeters)
	if err != nil {
		return nil, err
	}

	// 2. Filter by capacity
	var matchedTrucks []model.Truck
	for _, t := range trucks {
		if t.CapacityTons >= load.WeightTons {
			matchedTrucks = append(matchedTrucks, t)
		}
	}

	return matchedTrucks, nil
}
