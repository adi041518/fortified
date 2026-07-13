package user

import (
	"context"
	"errors"

	"github.com/adityakadambala/fortified/internal/model"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Service interface {
	GetProfile(ctx context.Context, userIDStr string) (*model.User, error)
	UpdateProfile(ctx context.Context, userIDStr, name, languagePref, regionCluster string) (*model.User, error)
	VerifyKYC(ctx context.Context, userIDStr, idType, idNumber string) (*model.User, error)
}

type service struct {
	repo Repository
}

func NewService(repo Repository) Service {
	return &service{repo: repo}
}

func (s *service) GetProfile(ctx context.Context, userIDStr string) (*model.User, error) {
	objID, err := primitive.ObjectIDFromHex(userIDStr)
	if err != nil {
		return nil, errors.New("invalid user ID")
	}

	return s.repo.GetByID(ctx, objID)
}

func (s *service) UpdateProfile(ctx context.Context, userIDStr, name, languagePref, regionCluster string) (*model.User, error) {
	objID, err := primitive.ObjectIDFromHex(userIDStr)
	if err != nil {
		return nil, errors.New("invalid user ID")
	}

	user, err := s.repo.GetByID(ctx, objID)
	if err != nil {
		return nil, err
	}

	if name != "" {
		user.Name = name
	}
	if languagePref != "" {
		user.LanguagePref = languagePref
	}
	if regionCluster != "" {
		user.RegionCluster = regionCluster
	}

	err = s.repo.Update(ctx, user)
	if err != nil {
		return nil, err
	}

	return user, nil
}

func (s *service) VerifyKYC(ctx context.Context, userIDStr, idType, idNumber string) (*model.User, error) {
	objID, err := primitive.ObjectIDFromHex(userIDStr)
	if err != nil {
		return nil, errors.New("invalid user ID")
	}

	user, err := s.repo.GetByID(ctx, objID)
	if err != nil {
		return nil, err
	}

	if idType == "aadhaar" {
		if len(idNumber) != 12 {
			return nil, errors.New("aadhaar card number must be exactly 12 digits")
		}
		user.KYC.AadhaarVerified = true
	} else if idType == "pan" {
		if len(idNumber) != 10 {
			return nil, errors.New("pan card number must be exactly 10 characters")
		}
		user.KYC.PanVerified = true
	} else if idType == "gst" {
		if len(idNumber) != 15 {
			return nil, errors.New("gst number must be exactly 15 characters")
		}
		user.KYC.GSTNumber = idNumber
	} else {
		return nil, errors.New("invalid verification document type (choose aadhaar, pan, or gst)")
	}

	err = s.repo.Update(ctx, user)
	if err != nil {
		return nil, err
	}

	return user, nil
}
