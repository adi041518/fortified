package truck

import (
	"context"

	"github.com/adityakadambala/fortified/internal/model"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
)

type Repository interface {
	Create(ctx context.Context, truck *model.Truck) error
	GetByID(ctx context.Context, id primitive.ObjectID) (*model.Truck, error)
	GetByRegistrationNumber(ctx context.Context, regNum string) (*model.Truck, error)
	Update(ctx context.Context, truck *model.Truck) error
	GetByOwner(ctx context.Context, ownerID primitive.ObjectID) ([]model.Truck, error)
	FindAvailableNear(ctx context.Context, lon, lat float64, maxDistanceMeters float64) ([]model.Truck, error)
}

type mongoRepository struct {
	collection *mongo.Collection
}

func NewRepository(db *mongo.Database) Repository {
	return &mongoRepository{
		collection: db.Collection("trucks"),
	}
}

func (r *mongoRepository) Create(ctx context.Context, truck *model.Truck) error {
	if truck.ID.IsZero() {
		truck.ID = primitive.NewObjectID()
	}
	_, err := r.collection.InsertOne(ctx, truck)
	return err
}

func (r *mongoRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*model.Truck, error) {
	var truck model.Truck
	err := r.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&truck)
	if err != nil {
		return nil, err
	}
	return &truck, nil
}

func (r *mongoRepository) GetByRegistrationNumber(ctx context.Context, regNum string) (*model.Truck, error) {
	var truck model.Truck
	err := r.collection.FindOne(ctx, bson.M{"registration_number": regNum}).Decode(&truck)
	if err != nil {
		return nil, err
	}
	return &truck, nil
}

func (r *mongoRepository) Update(ctx context.Context, truck *model.Truck) error {
	_, err := r.collection.ReplaceOne(ctx, bson.M{"_id": truck.ID}, truck)
	return err
}

func (r *mongoRepository) GetByOwner(ctx context.Context, ownerID primitive.ObjectID) ([]model.Truck, error) {
	cursor, err := r.collection.Find(ctx, bson.M{"owner_id": ownerID})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var trucks []model.Truck
	if err = cursor.All(ctx, &trucks); err != nil {
		return nil, err
	}
	return trucks, nil
}

func (r *mongoRepository) FindAvailableNear(ctx context.Context, lon, lat float64, maxDistanceMeters float64) ([]model.Truck, error) {
	query := bson.M{
		"status": "available",
		"current_location": bson.M{
			"$nearSphere": bson.M{
				"$geometry": bson.M{
					"type":        "Point",
					"coordinates": []float64{lon, lat},
				},
				"$maxDistance": maxDistanceMeters,
			},
		},
	}

	cursor, err := r.collection.Find(ctx, query)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var trucks []model.Truck
	if err = cursor.All(ctx, &trucks); err != nil {
		return nil, err
	}
	return trucks, nil
}
