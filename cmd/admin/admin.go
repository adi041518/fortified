package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"time"

	"github.com/adityakadambala/fortified/pkg/config"
	"github.com/adityakadambala/fortified/pkg/db"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson"
)

func main() {
	log.Println("Starting Admin Interface for MongoDB...")

	// Load config
	cfg := config.LoadConfig()

	// Connect to MongoDB
	mongoDB, err := db.ConnectMongo(cfg.MongoURI, cfg.MongoDB)
	if err != nil {
		log.Fatalf("Fatal: Failed to connect to MongoDB: %v", err)
	}

	// Setup router
	r := gin.Default()

	// Configure CORS
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"}, // Allow all for admin interface
		AllowMethods:     []string{"GET", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * 60 * 60,
	}))

	// Admin routes
	r.GET("/admin/db", func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		// Get database stats
		stats := bson.M{}
		err := mongoDB.Database.RunCommand(ctx, bson.D{{Key: "dbStats", Value: 1}}).Decode(&stats)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"database": cfg.MongoDB,
			"stats":    stats,
		})
	})

	r.GET("/admin/collections", func(c *gin.Context) {
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		collections, err := mongoDB.Database.ListCollectionNames(ctx, bson.M{})
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"collections": collections,
		})
	})

	r.GET("/admin/:collection", func(c *gin.Context) {
		collectionName := c.Param("collection")
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()

		collection := mongoDB.Database.Collection(collectionName)

		// Get count
		count, err := collection.CountDocuments(ctx, bson.M{})
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		// Get sample documents (limit to 50)
		cursor, err := collection.Find(ctx, bson.M{}, nil)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		defer cursor.Close(ctx)

		var documents []bson.M
		if err = cursor.All(ctx, &documents); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		// Limit to 50 documents for display
		if len(documents) > 50 {
			documents = documents[:50]
		}

		c.JSON(http.StatusOK, gin.H{
			"collection": collectionName,
			"count":      count,
			"documents":  documents,
		})
	})

	// HTML interface
	r.GET("/admin", func(c *gin.Context) {
		html := `
		<!DOCTYPE html>
		<html>
		<head>
			<title>MongoDB Admin - Fortified</title>
			<style>
				body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
				.container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
				h1 { color: #333; border-bottom: 2px solid #4CAF50; padding-bottom: 10px; }
				.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin: 20px 0; }
				.stat-card { background: #f8f9fa; padding: 15px; border-radius: 8px; border-left: 4px solid #4CAF50; }
				.collection-list { list-style: none; padding: 0; }
				.collection-item { background: #e9f7ef; margin: 5px 0; padding: 10px 15px; border-radius: 5px; cursor: pointer; display: flex; justify-content: space-between; }
				.collection-item:hover { background: #d4edda; }
				.documents { margin-top: 20px; background: #f8f9fa; padding: 15px; border-radius: 8px; max-height: 500px; overflow-y: auto; }
				pre { background: #2d2d2d; color: #f8f8f2; padding: 15px; border-radius: 5px; overflow-x: auto; }
				.loading { text-align: center; padding: 20px; color: #666; }
			</style>
		</head>
		<body>
			<div class="container">
				<h1>🚚 Fortified MongoDB Admin</h1>
				<p>Database: <strong id="dbName">Loading...</strong></p>
				
				<div id="stats" class="stats">
					<div class="loading">Loading statistics...</div>
				</div>
				
				<h2>Collections</h2>
				<div id="collections" class="loading">Loading collections...</div>
				
				<div id="documents" class="documents" style="display: none;">
					<h3>Documents in: <span id="currentCollection"></span></h3>
					<pre id="documentsContent">Select a collection to view documents</pre>
				</div>
			</div>
			
			<script>
				async function fetchData(url) {
					const response = await fetch(url);
					return await response.json();
				}
				
				async function loadDatabaseInfo() {
					try {
						// Load database info
						const dbInfo = await fetchData('/admin/db');
						document.getElementById('dbName').textContent = dbInfo.database;
						
						// Display stats
						const stats = dbInfo.stats;
						const statsHtml = `
							<div class="stat-card">
								<strong>Collections</strong><br>
								${stats.collections}
							</div>
							<div class="stat-card">
								<strong>Documents</strong><br>
								${stats.objects}
							</div>
							<div class="stat-card">
								<strong>Size</strong><br>
								${(stats.dataSize / 1024 / 1024).toFixed(2)} MB
							</div>
							<div class="stat-card">
								<strong>Storage</strong><br>
								${(stats.storageSize / 1024 / 1024).toFixed(2)} MB
							</div>
						`;
						document.getElementById('stats').innerHTML = statsHtml;
						
						// Load collections
						const collections = await fetchData('/admin/collections');
						let collectionsHtml = '<ul class="collection-list">';
						collections.collections.forEach(collection => {
							collectionsHtml += \`
								<li class="collection-item" onclick="loadCollection('\${collection}')">
									<span>\${collection}</span>
									<span>→</span>
								</li>
							\`;
						});
						collectionsHtml += '</ul>';
						document.getElementById('collections').innerHTML = collectionsHtml;
						
					} catch (error) {
						console.error('Error loading data:', error);
						document.getElementById('stats').innerHTML = '<div style="color: red;">Error loading statistics</div>';
						document.getElementById('collections').innerHTML = '<div style="color: red;">Error loading collections</div>';
					}
				}
				
				async function loadCollection(collectionName) {
					try {
						document.getElementById('currentCollection').textContent = collectionName;
						document.getElementById('documents').style.display = 'block';
						document.getElementById('documentsContent').textContent = 'Loading...';
						
						const data = await fetchData(\`/admin/\${collectionName}\`);
						document.getElementById('documentsContent').textContent = 
							JSON.stringify(data, null, 2);
						
						// Scroll to documents
						document.getElementById('documents').scrollIntoView({ behavior: 'smooth' });
					} catch (error) {
						console.error('Error loading collection:', error);
						document.getElementById('documentsContent').textContent = 'Error loading documents: ' + error.message;
					}
				}
				
				// Load data when page loads
				window.onload = loadDatabaseInfo;
			</script>
		</body>
		</html>
		`
		c.Header("Content-Type", "text/html")
		c.String(http.StatusOK, html)
	})

	log.Println("Admin interface starting on port 8091...")
	if err := r.Run(":8091"); err != nil {
		log.Fatalf("Fatal: Admin interface failed to start: %v", err)
	}
}