package load

import (
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	service Service
}

func NewHandler(service Service) *Handler {
	return &Handler{service: service}
}

type PostLoadRequest struct {
	CargoType            string    `json:"cargo_type" binding:"required"`
	WeightTons           float64   `json:"weight_tons" binding:"required"`
	PriceOffered         float64   `json:"price_offered" binding:"required"`
	PickupDate           time.Time `json:"pickup_date" binding:"required"`
	OriginAddress        string    `json:"origin_address" binding:"required"`
	OriginLatitude       float64   `json:"origin_latitude" binding:"required"`
	OriginLongitude      float64   `json:"origin_longitude" binding:"required"`
	DestinationAddress   string    `json:"destination_address" binding:"required"`
	DestinationLatitude  float64   `json:"destination_latitude" binding:"required"`
	DestinationLongitude float64   `json:"destination_longitude" binding:"required"`
}

func (h *Handler) Post(c *gin.Context) {
	userID, exists := c.Get("userID")
	role, roleExists := c.Get("role")
	if !exists || !roleExists || (role.(string) != "shipper" && role.(string) != "broker" && role.(string) != "admin") {
		c.JSON(http.StatusForbidden, gin.H{"error": "Unauthorized: Only shippers, brokers, and admins can post loads"})
		return
	}

	var req PostLoadRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	load, err := h.service.PostLoad(
		c.Request.Context(),
		userID.(string),
		req.CargoType,
		req.WeightTons,
		req.PriceOffered,
		req.PickupDate,
		req.OriginAddress,
		req.OriginLongitude,
		req.OriginLatitude,
		req.DestinationAddress,
		req.DestinationLongitude,
		req.DestinationLatitude,
	)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, load)
}

func (h *Handler) GetActive(c *gin.Context) {
	loads, err := h.service.GetActiveLoads(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, loads)
}

func (h *Handler) GetMy(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Unauthorized"})
		return
	}

	loads, err := h.service.GetMyLoads(c.Request.Context(), userID.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, loads)
}

func (h *Handler) GetMatches(c *gin.Context) {
	loadID := c.Param("id")

	maxDistStr := c.Query("max_distance")
	var maxDist float64
	if maxDistStr != "" {
		d, err := strconv.ParseFloat(maxDistStr, 64)
		if err == nil {
			maxDist = d
		}
	}

	trucks, err := h.service.GetMatchesForLoad(c.Request.Context(), loadID, maxDist)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, trucks)
}
