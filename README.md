# BREWORA ☕
### Crafted for the Moments That Matter

BREWORA is a full-stack coffee brand website built using HTML, CSS, JavaScript, Python Flask, and MySQL. The project demonstrates containerization, automated testing, continuous integration, and continuous deployment using Docker, GitHub Actions, and Jenkins.

## 🚀 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Python, Flask |
| Database | MySQL 8.4 |
| Containerization | Docker |
| Orchestration | Docker Compose |
| Version Control | Git, GitHub |
| Continuous Integration | GitHub Actions |
| CI/CD Automation | Jenkins |

## 🏗️ Architecture

BREWORA follows a three-tier architecture:

1. **Presentation Tier:** HTML, CSS and JavaScript frontend.
2. **Application Tier:** Python Flask backend handling business logic and REST APIs.
3. **Data Tier:** MySQL database storing application data.

Docker Compose manages the Flask and MySQL containers.

## ✨ Features

- Responsive coffee brand website.
- Six signature coffee products.
- Dynamic product filtering.
- Interactive brewing guide.
- Customer testimonials.
- Newsletter subscription.
- Contact form.
- Flask REST API integration.
- MySQL database integration.

## 🐳 Docker Implementation

BREWORA uses Docker Compose to manage two services:

**Web Service**
- Flask application.
- Docker image: `brewora-web`
- Container: `brewora-web`
- Port: 5000.

**Database Service**
- MySQL 8.4.
- Container: `brewora-mysql`
- Internal port: 3306.
- Host port: 3307.
- Persistent Docker volume: `brewora-mysql-data`.

MySQL credentials are supplied through environment variables in `.env`.

The database uses persistent storage to retain data across container restarts and application deployments.

## ⚙️ Run the Project Locally

### Prerequisites
- Git
- Docker Desktop
- Docker Compose

### 1. Clone the repository

```bash
git clone https://github.com/onkaravhad26/Brewora-coffee-website.git
cd Brewora-coffee-website
```

### 2. Configure environment variables

Create a `.env` file in the project root.

Configure these variables using your own secure credentials:

```env
MYSQL_ROOT_PASSWORD=your_root_password
MYSQL_DATABASE=brewora
MYSQL_USER=brewora_user
MYSQL_PASSWORD=your_database_password

DB_HOST=db
DB_PORT=3306
DB_NAME=brewora
DB_USER=brewora_user
DB_PASSWORD=your_database_password
```

Never commit `.env` to GitHub.

### 3. Start the application

```bash
docker compose up -d --build
```

### 4. Verify containers

```bash
docker compose ps
```

### 5. Open the website

http://localhost:5000

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Homepage |
| GET | `/api/products` | Retrieve products |
| GET | `/api/products/<id>` | Retrieve individual product |
| POST | `/api/subscribe` | Newsletter subscription |
| POST | `/api/contact` | Contact form submission |

## 🔄 CI/CD Pipeline

BREWORA implements automated CI/CD using GitHub Actions and Jenkins.

### GitHub Actions
- Connected to the GitHub repository.
- Executes the configured CI workflow on code changes.
- Provides automated workflow execution and status.

### Jenkins Pipeline

The Jenkins pipeline automates the following stages:

1. **Checkout:** Retrieves source code from GitHub.
2. **Build:** Builds the BREWORA Docker image.
3. **Test:** Runs Python syntax compilation inside a temporary Docker container.
4. **Deploy:** Deploys the Flask application using Docker Compose.

### Pipeline Flow

```text
       Developer
           |
           v
         GitHub
           |
           v
    GitHub Actions
           |
           v
        Jenkins
           |
           v
       Checkout
           |
           v
     Docker Build
           |
           v
    Application Test
           |
           v
   Docker Compose
       Deploy
           |
           v
     BREWORA Web
           |
           v
      MySQL 8.4
```

## ❤️ Application Health Monitoring

Docker Compose includes a Flask health check.

- Tests the `/api/products` endpoint.
- Runs every 30 seconds.
- Uses a 10-second timeout.
- Allows three retries.
- Includes a 20-second startup grace period.

Container health can be checked using:

```bash
docker compose ps
```

## 🗄️ Database Persistence

MySQL data is stored in the named Docker volume:

`brewora-mysql-data`

This allows database data to survive normal container recreation and application deployments.

**Important:** Avoid deleting the database volume when rebuilding or deploying the application.

## 🔗 Repository

GitHub: https://github.com/onkaravhad26/Brewora-coffee-website

## 📌 Project Status

- Flask + MySQL integration: Completed
- Docker containerization: Completed
- Docker Compose orchestration: Completed
- GitHub Actions CI: Implemented
- Jenkins automated build: Implemented
- Automated Python syntax testing: Implemented
- Jenkins Docker Compose deployment: Implemented
- Application health checks: Implemented
- Public cloud deployment: Not yet completed

---

**BREWORA – Crafted for the Moments That Matter.**