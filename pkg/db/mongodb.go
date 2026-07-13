package db

import (
	"context"
	"log"
	"time"

	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

type DB struct {
	Client   *mongo.Client
	Database *mongo.Database
}

func ConnectMongo(uri, dbName string) (*DB, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	clientOpts := options.Client().ApplyURI(uri)
	client, err := mongo.Connect(ctx, clientOpts)
	if err != nil {
		return nil, err
	}

	err = client.Ping(ctx, nil)
	if err != nil {
		return nil, err
	}

	log.Println("Successfully connected to MongoDB")
	database := client.Database(dbName)

	db := &DB{
		Client:   client,
		Database: database,
	}

	// Initialize Indexes
	if err := db.initIndexes(); err != nil {
		log.Printf("Warning: Failed to initialize indexes: %v", err)
	}

	return db, nil
}

func (db *DB) initIndexes() error {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	// Users Collection Index: unique on phone
	usersCol := db.Database.Collection("users")
	_, err := usersCol.Indexes().CreateOne(ctx, mongo.IndexModel{
		Keys:    bson.D{{Key: "phone", Value: 1}},
		Options: options.Index().SetUnique(true),
	})
	if err != nil {
		return err
	}

	// Trucks Collection Indexes: unique on registration_number, 2dsphere on current_location
	trucksCol := db.Database.Collection("trucks")
	_, err = trucksCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{
			Keys:    bson.D{{Key: "registration_number", Value: 1}},
			Options: options.Index().SetUnique(true),
		},
		{
			Keys: bson.D{{Key: "current_location", Value: "2dsphere"}},
		},
	})
	if err != nil {
		return err
	}

	// Loads Collection Indexes: 2dsphere on origin & destination, compound index on status & pickup_date
	loadsCol := db.Database.Collection("loads")
	_, err = loadsCol.Indexes().CreateMany(ctx, []mongo.IndexModel{
		{
			Keys: bson.D{{Key: "origin", Value: "2dsphere"}},
		},
		{
			Keys: bson.D{{Key: "destination", Value: "2dsphere"}},
		},
		{
			Keys: bson.D{
				{Key: "status", Value: 1},
				{Key: "pickup_date", Value: 1},
			},
		},
	})
	if err != nil {
		return err
	}

	log.Println("Database indexes initialized successfully")
	return nil
}
