package load

import (
	"context"

	"github.com/adityakadambala/fortified/internal/model"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
)

type Repository interface {
	Create(ctx context.Context, load *model.Load) error
	GetByID(ctx context.Context, id primitive.ObjectID) (*model.Load, error)
	GetActive(ctx context.Context) ([]model.Load, error)
	GetByShipper(ctx context.Context, shipperID primitive.ObjectID) ([]model.Load, error)
}

type mongoRepository struct {
	collection *mongo.Collection
}

func NewRepository(db *mongo.Database) Repository {
	return &mongoRepository{
		collection: db.Collection("loads"),
	}
}

func (r *mongoRepository) Create(ctx context.Context, load *model.Load) error {
	if load.ID.IsZero() {
		load.ID = primitive.NewObjectID()
	}
	_, err := r.collection.InsertOne(ctx, load)
	return err
}

func (r *mongoRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*model.Load, error) {
	var load model.Load
	err := r.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&load)
	if err != nil {
		return nil, err
	}
	return &load, nil
}

func (r *mongoRepository) GetActive(ctx context.Context) ([]model.Load, error) {
	query := bson.M{
		"status": bson.M{"$in": []string{"posted", "matched"}},
	}
	cursor, err := r.collection.Find(ctx, query)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var loads []model.Load
	if err = cursor.All(ctx, &loads); err != nil {
		return nil, err
	}
	return loads, nil
}

func (r *mongoRepository) GetByShipper(ctx context.Context, shipperID primitive.ObjectID) ([]model.Load, error) {
	cursor, err := r.collection.Find(ctx, bson.M{"shipper_id": shipperID})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var loads []model.Load
	if err = cursor.All(ctx, &loads); err != nil {
		return nil, err
	}
	return loads, nil
}
