
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {

        stage('Checkout') {
            steps {
                echo '========== BREWORA SOURCE CHECKOUT =========='
                checkout scm
            }
        }

        stage('Build Docker Image') {
            steps {
                echo '========== BUILDING DOCKER IMAGE =========='
                bat 'docker build -t brewora-web .'
            }
        }

        stage('Test Application') {
            steps {
                echo '========== TESTING PYTHON APPLICATION =========='
                bat 'docker run --rm brewora-web python -m py_compile app.py database.py'
                echo 'Python syntax tests passed!'
            }
        }

        stage('Deploy BREWORA') {
            steps {
                echo '========== DEPLOYING BREWORA =========='
                bat '"C:\\Users\\Subhash\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker-compose.exe" -p brewora -f "E:\\ONKAR\\anti gravity\\coffee website\\BREWORA\\docker-compose.yml" up -d --build --no-deps web'
                echo 'BREWORA deployment command completed!'
            }
        }
    }

    post {
        success {
            echo '=========================================='
            echo 'BREWORA CI/CD PIPELINE SUCCESSFUL!'
            echo 'Build, Test and Deployment completed.'
            echo '=========================================='
        }

        failure {
            echo '=========================================='
            echo 'BREWORA CI/CD PIPELINE FAILED!'
            echo 'Check the failed stage in Console Output.'
            echo '=========================================='
        }

        always {
            echo 'BREWORA pipeline execution finished.'
        }
    }
}
