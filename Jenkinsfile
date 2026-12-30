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