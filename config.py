import os
from datetime import datetime

class Config:
    # Paths
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    MODELS_DIR = os.path.join(BASE_DIR, 'models')
    DATA_DIR = os.path.join(BASE_DIR, 'data')
    
    # ML Model Parameters
    RANDOM_STATE = 42
    TEST_SIZE = 0.2
    VALIDATION_SIZE = 0.1
    
    # Random Forest Hyperparameters
    RF_PARAMS = {
        'n_estimators': 200,
        'max_depth': 20,
        'min_samples_split': 5,
        'min_samples_leaf': 2,
        'max_features': 'sqrt',
        'bootstrap': True,
        'random_state': RANDOM_STATE,
        'n_jobs': -1
    }
    
    # Cities and Crime Types (Indian Context)
    INDIAN_CITIES = ['Hyderabad', 'Mumbai', 'Kolkata', 'Bengaluru', 'Chennai', 
                     'Delhi', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow']
    
    CRIME_CATEGORIES = [
        'Murder', 'Robbery', 'Burglary', 'Theft', 'Assault',
        'Kidnapping', 'Cyber Crime', 'Drug Offenses', 'Domestic Violence',
        'Fraud', 'Rioting', 'Molestation', 'Eve Teasing', 'Chain Snatching'
    ]
    
    # Features for prediction
    FEATURES = [
        'city', 'crime_type', 'year', 'month', 'day_of_week',
        'population_density', 'economic_index', 'police_presence',
        'season', 'festival_month', 'temperature', 'humidity',
        'unemployment_rate', 'literacy_rate', 'youth_population'
    ]
    
    # Target variable
    TARGET = 'incident_count'
    
    # Data Generation Parameters
    START_YEAR = 2015
    END_YEAR = 2023
    PREDICTION_YEARS = 3
    
    # Visualization Settings
    PLOTLY_TEMPLATE = 'plotly_dark'
    COLOR_SCHEME = {
        'primary': '#FF6B00',  # Saffron
        'secondary': '#FFFFFF',  # White
        'tertiary': '#138808',  # Green
        'accent': '#1A237E',  # Navy Blue
        'danger': '#D50000',  # Red
        'success': '#00C853'   # Green
    }
    
    # API Settings
    API_PORT = 5000
    DEBUG_MODE = True
    
    @staticmethod
    def get_model_path(filename):
        return os.path.join(Config.MODELS_DIR, filename)