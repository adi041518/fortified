package middleware

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

func TestAuthMiddleware(t *testing.T) {
	gin.SetMode(gin.TestMode)
	jwtSecret := "test_secret_key"

	// Generate valid test token
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": "test_user_123",
		"role":    "shipper",
		"exp":     time.Now().Add(1 * time.Hour).Unix(),
	})
	validToken, err := token.SignedString([]byte(jwtSecret))
	if err != nil {
		t.Fatalf("failed to sign token: %v", err)
	}

	// Generate expired token
	expiredTokenObj := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"user_id": "test_user_123",
		"role":    "shipper",
		"exp":     time.Now().Add(-1 * time.Hour).Unix(),
	})
	expiredToken, _ := expiredTokenObj.SignedString([]byte(jwtSecret))

	tests := []struct {
		name           string
		authHeader     string
		expectedStatus int
		verifyContext  bool
	}{
		{
			name:           "Valid Token",
			authHeader:     "Bearer " + validToken,
			expectedStatus: http.StatusOK,
			verifyContext:  true,
		},
		{
			name:           "No Auth Header",
			authHeader:     "",
			expectedStatus: http.StatusUnauthorized,
			verifyContext:  false,
		},
		{
			name:           "Invalid Format",
			authHeader:     "Token " + validToken,
			expectedStatus: http.StatusUnauthorized,
			verifyContext:  false,
		},
		{
			name:           "Expired Token",
			authHeader:     "Bearer " + expiredToken,
			expectedStatus: http.StatusUnauthorized,
			verifyContext:  false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			r := gin.New()
			r.Use(AuthMiddleware(jwtSecret))
			r.GET("/test", func(c *gin.Context) {
				if tt.verifyContext {
					userID, existsID := c.Get("userID")
					role, existsRole := c.Get("role")
					if !existsID || userID.(string) != "test_user_123" {
						t.Errorf("expected userID in context to be test_user_123")
					}
					if !existsRole || role.(string) != "shipper" {
						t.Errorf("expected role in context to be shipper")
					}
				}
				c.Status(http.StatusOK)
			})

			req, _ := http.NewRequest("GET", "/test", nil)
			if tt.authHeader != "" {
				req.Header.Set("Authorization", tt.authHeader)
			}

			w := httptest.NewRecorder()
			r.ServeHTTP(w, req)

			if w.Code != tt.expectedStatus {
				t.Errorf("expected status %d, got %d", tt.expectedStatus, w.Code)
			}
		})
	}
}
