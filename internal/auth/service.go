package auth

import (
	"context"
	"errors"
	"time"

	"github.com/adityakadambala/fortified/internal/model"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

type Service interface {
	Register(ctx context.Context, name, phone, password, role, languagePref, regionCluster string) (*model.User, error)
	Login(ctx context.Context, phone, password string) (string, error)
	GenerateTokenForUser(ctx context.Context, phone string) (string, error)
}

type service struct {
	repo      Repository
	jwtSecret string
}

func NewService(repo Repository, jwtSecret string) Service {
	return &service{
		repo:      repo,
		jwtSecret: jwtSecret,
	}
}

func (s *service) Register(ctx context.Context, name, phone, password, role, languagePref, regionCluster string) (*model.User, error) {
	// check if user already exists
	existing, _ := s.repo.GetUserByPhone(ctx, phone)
	if existing != nil {
		return nil, errors.New("phone number already registered")
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	user := &model.User{
		Name:          name,
		Phone:         phone,
		Password:      string(hashedPassword),
		Role:          role,
		LanguagePref:  languagePref,
		RegionCluster: regionCluster,
		KYC: model.KYC{
			AadhaarVerified: false,
			PanVerified:     false,
		},
	}

	err = s.repo.CreateUser(ctx, user)
	if err != nil {
		return nil, err
	}

	return user, nil
}

func (s *service) Login(ctx context.Context, phone, password string) (string, error) {
	user, err := s.repo.GetUserByPhone(ctx, phone)
	if err != nil {
		return "", errors.New("invalid phone number or password")
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(password))
	if err != nil {
		return "", errors.New("invalid phone number or password")
	}

	// Generate JWT
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": user.ID.Hex(),
		"role":    user.Role,
		"exp":     time.Now().Add(24 * time.Hour).Unix(),
	})

	tokenString, err := token.SignedString([]byte(s.jwtSecret))
	if err != nil {
		return "", err
	}

	return tokenString, nil
}

func (s *service) GenerateTokenForUser(ctx context.Context, phone string) (string, error) {
	user, err := s.repo.GetUserByPhone(ctx, phone)
	if err != nil {
		return "", errors.New("user not found")
	}

	// Generate JWT
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": user.ID.Hex(),
		"role":    user.Role,
		"exp":     time.Now().Add(24 * time.Hour).Unix(),
	})

	return token.SignedString([]byte(s.jwtSecret))
}
