package main

import (
	"log"

	"github.com/adityakadambala/fortified/internal/auth"
	"github.com/adityakadambala/fortified/internal/load"
	"github.com/adityakadambala/fortified/internal/middleware"
	"github.com/adityakadambala/fortified/internal/truck"
	"github.com/adityakadambala/fortified/internal/user"
	"github.com/adityakadambala/fortified/pkg/config"
	"github.com/adityakadambala/fortified/pkg/db"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	log.Println("Starting Highway Freight-Matching Platform Monolith...")

	// 1. Load config
	cfg := config.LoadConfig()

	// 2. Connect to Database
	mongoDB, err := db.ConnectMongo(cfg.MongoURI, cfg.MongoDB)
	if err != nil {
		log.Fatalf("Fatal: Failed to connect to MongoDB: %v", err)
	}

	// 3. Initialize Repositories
	authRepo := auth.NewRepository(mongoDB.Database)
	userRepo := user.NewRepository(mongoDB.Database)
	truckRepo := truck.NewRepository(mongoDB.Database)
	loadRepo := load.NewRepository(mongoDB.Database)

	// 4. Initialize Services
	authService := auth.NewService(authRepo, cfg.JWTSecret)
	userService := user.NewService(userRepo)
	truckService := truck.NewService(truckRepo)
	loadService := load.NewService(loadRepo, truckRepo)

	// 5. Initialize Handlers
	authHandler := auth.NewHandler(authService)
	userHandler := user.NewHandler(userService)
	truckHandler := truck.NewHandler(truckService)
	loadHandler := load.NewHandler(loadService)

	// 6. Setup Router
	r := gin.Default()

	// Configure CORS middleware
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:8080"},
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization", "Accept", "X-Requested-With"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * 60 * 60, // 12 hours
	}))

	// Base API Group
	api := r.Group("/api")
	{
		// Public Auth Routes
		authRoutes := api.Group("/auth")
		{
			authRoutes.POST("/register", authHandler.Register)
			authRoutes.POST("/login", authHandler.Login)
			authRoutes.POST("/send-otp", authHandler.SendOTP)
			authRoutes.POST("/verify-otp", authHandler.VerifyOTP)
		}

		// Authenticated Routes Guarded by JWT Middleware
		authMiddleware := middleware.AuthMiddleware(cfg.JWTSecret)
		authenticated := api.Group("")
		authenticated.Use(authMiddleware)
		{
			// User Profile Routes
			userRoutes := authenticated.Group("/user")
			{
				userRoutes.GET("/profile", userHandler.GetProfile)
				userRoutes.PUT("/profile", userHandler.UpdateProfile)
				userRoutes.POST("/kyc", userHandler.VerifyKYC)
			}

			// Truck Routes
			truckRoutes := authenticated.Group("/trucks")
			{
				truckRoutes.POST("", truckHandler.Register)
				truckRoutes.PUT("/:id/location", truckHandler.UpdateLocation)
				truckRoutes.PUT("/:id/status", truckHandler.UpdateStatus)
				truckRoutes.GET("/my", truckHandler.GetMyTrucks)
			}

			// Load Routes
			loadRoutes := authenticated.Group("/loads")
			{
				loadRoutes.POST("", loadHandler.Post)
				loadRoutes.GET("/active", loadHandler.GetActive)
				loadRoutes.GET("/my", loadHandler.GetMy)
				loadRoutes.GET("/:id/matches", loadHandler.GetMatches)
			}
		}
	}

	log.Printf("Server starting on port %s...", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatalf("Fatal: Server failed to start: %v", err)
	}
}
