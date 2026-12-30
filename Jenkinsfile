
pipeline {
    agent any

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out BREWORA source code'
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Building BREWORA Docker image'
                bat 'docker build -t brewora-web .'
            }
        }

        stage('Test Application') {
            steps {
                echo 'Testing BREWORA Python files'
                bat 'docker run --rm brewora-web python -m py_compile app.py database.py'
            }
        }

    }

    post {
        success {
            echo 'BREWORA pipeline completed successfully!'
        }

        failure {
            echo 'BREWORA pipeline failed. Check console output.'
        }
    }
}
