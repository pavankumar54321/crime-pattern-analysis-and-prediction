import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta
import pickle
import os
from config import Config

class CrimeDataGenerator:
    """Generate realistic crime data for Indian cities"""
    
    def __init__(self):
        self.cities = Config.INDIAN_CITIES
        self.crime_types = Config.CRIME_CATEGORIES
        self.start_year = Config.START_YEAR
        self.end_year = Config.END_YEAR
        
        # City-specific characteristics
        self.city_profiles = {
            'Hyderabad': {
                'population': 10.5,  # in millions
                'crime_base': 1.0,
                'cyber_crime_multiplier': 1.8,
                'tech_index': 0.8
            },
            'Mumbai': {
                'population': 20.5,
                'crime_base': 1.5,
                'cyber_crime_multiplier': 1.3,
                'financial_index': 0.9
            },
            'Kolkata': {
                'population': 14.9,
                'crime_base': 1.2,
                'cyber_crime_multiplier': 1.1,
                'cultural_index': 0.8
            },
            'Bengaluru': {
                'population': 12.3,
                'crime_base': 1.1,
                'cyber_crime_multiplier': 2.0,
                'tech_index': 0.9
            },
            'Chennai': {
                'population': 10.7,
                'crime_base': 0.9,
                'cyber_crime_multiplier': 1.5,
                'industrial_index': 0.7
            },
            'Delhi': {
                'population': 19.0,
                'crime_base': 1.8,
                'cyber_crime_multiplier': 1.6,
                'political_index': 0.9
            },
            'Pune': {
                'population': 7.2,
                'crime_base': 0.8,
                'cyber_crime_multiplier': 1.7,
                'education_index': 0.8
            },
            'Ahmedabad': {
                'population': 7.6,
                'crime_base': 0.9,
                'cyber_crime_multiplier': 1.2,
                'business_index': 0.7
            },
            'Jaipur': {
                'population': 3.9,
                'crime_base': 0.7,
                'cyber_crime_multiplier': 1.0,
                'tourist_index': 0.8
            },
            'Lucknow': {
                'population': 3.6,
                'crime_base': 0.8,
                'cyber_crime_multiplier': 1.1,
                'administrative_index': 0.7
            }
        }
        
        # Crime type base rates (per 100,000 population)
        self.crime_base_rates = {
            'Murder': 2.5,
            'Robbery': 15.0,
            'Burglary': 45.0,
            'Theft': 120.0,
            'Assault': 85.0,
            'Kidnapping': 8.0,
            'Cyber Crime': 25.0,
            'Drug Offenses': 20.0,
            'Domestic Violence': 60.0,
            'Fraud': 35.0,
            'Rioting': 5.0,
            'Molestation': 25.0,
            'Eve Teasing': 40.0,
            'Chain Snatching': 12.0
        }
        
        # Trend factors (annual change rate)
        self.crime_trends = {
            'Murder': -0.03,  # Decreasing
            'Robbery': -0.02,
            'Burglary': -0.01,
            'Theft': 0.01,
            'Assault': 0.005,
            'Kidnapping': 0.02,
            'Cyber Crime': 0.15,  # Rapidly increasing
            'Drug Offenses': 0.04,
            'Domestic Violence': 0.02,
            'Fraud': 0.08,
            'Rioting': 0.0,
            'Molestation': 0.03,
            'Eve Teasing': -0.01,
            'Chain Snatching': -0.02
        }
        
        # Seasonal patterns (monthly multipliers)
        self.seasonal_patterns = {
            'Summer': [1.1, 1.2, 1.3, 1.2, 1.1, 1.0],  # Apr-Sep
            'Winter': [1.0, 1.0, 1.0, 0.9, 0.8, 0.9]   # Oct-Mar
        }
        
        # Festival months (higher crime)
        self.festival_months = {
            'Hyderabad': [1, 8, 9],  # Sankranti, Ramadan, Dussehra
            'Mumbai': [1, 8, 10],    # Makar Sankranti, Ganesh Chaturthi, Diwali
            'Kolkata': [1, 4, 10],   # Sankranti, Durga Puja, Diwali
            'Bengaluru': [1, 9, 10], # Sankranti, Dussehra, Diwali
            'Chennai': [1, 4, 10]    # Pongal, Tamil New Year, Diwali
        }
    
    def generate_features(self, city, year, month, crime_type):
        """Generate realistic features for ML model"""
        
        profile = self.city_profiles[city]
        base_rate = self.crime_base_rates[crime_type]
        trend = self.crime_trends[crime_type]
        
        # Time-based features
        year_index = year - self.start_year
        seasonal_index = month % 6  # 0-5 for seasonal pattern
        
        # Calculate base incident count
        population_factor = profile['population'] * 10  # Scale to actual numbers
        city_factor = profile['crime_base']
        
        # Apply crime-specific multipliers
        if crime_type == 'Cyber Crime':
            city_factor *= profile.get('cyber_crime_multiplier', 1.0)
        
        # Apply trend over years
        trend_factor = (1 + trend) ** year_index
        
        # Get seasonal adjustment
        season = 'Summer' if month in [4, 5, 6, 7, 8, 9] else 'Winter'
        seasonal_multiplier = self.seasonal_patterns[season][seasonal_index % 6]
        
        # Festival multiplier
        festival_multiplier = 1.2 if month in self.festival_months.get(city, []) else 1.0
        
        # Calculate base incidents
        base_incidents = base_rate * population_factor * city_factor / 100000
        
        # Apply all factors
        incidents = base_incidents * trend_factor * seasonal_multiplier * festival_multiplier
        
        # Add randomness
        incidents *= np.random.uniform(0.85, 1.15)
        
        # Generate additional features for ML
        features = {
            'city': city,
            'crime_type': crime_type,
            'year': year,
            'month': month,
            'day_of_week': np.random.randint(0, 7),
            'population_density': profile['population'] * np.random.uniform(0.8, 1.2),
            'economic_index': np.random.uniform(0.5, 0.9),
            'police_presence': np.random.uniform(0.3, 0.8),
            'season': 0 if season == 'Summer' else 1,
            'festival_month': 1 if festival_multiplier > 1 else 0,
            'temperature': np.random.uniform(25, 40) if season == 'Summer' else np.random.uniform(15, 30),
            'humidity': np.random.uniform(50, 90),
            'unemployment_rate': np.random.uniform(3, 8),
            'literacy_rate': np.random.uniform(75, 95),
            'youth_population': np.random.uniform(25, 40),
            'incident_count': max(1, int(incidents))
        }
        
        return features
    
    def generate_dataset(self, save_to_file=False):
        """Generate complete dataset"""
        
        data = []
        
        for city in self.cities:
            print(f"Generating data for {city}...")
            for year in range(self.start_year, self.end_year + 1):
                for month in range(1, 13):
                    for crime_type in self.crime_types:
                        features = self.generate_features(city, year, month, crime_type)
                        data.append(features)
        
        df = pd.DataFrame(data)
        
        # Add derived features
        df['crime_severity'] = self._calculate_severity(df['crime_type'])
        df['time_of_day'] = np.random.randint(0, 4)  # 0=Night, 1=Morning, 2=Afternoon, 3=Evening
        df['weekend'] = df['day_of_week'].apply(lambda x: 1 if x >= 5 else 0)
        df['quarter'] = ((df['month'] - 1) // 3) + 1
        
        if save_to_file:
            os.makedirs(Config.DATA_DIR, exist_ok=True)
            filepath = os.path.join(Config.DATA_DIR, 'crime_data.csv')
            df.to_csv(filepath, index=False)
            print(f"Dataset saved to {filepath}")
        
        return df
    
    def _calculate_severity(self, crime_type_series):
        """Calculate crime severity score"""
        severity_map = {
            'Murder': 10,
            'Kidnapping': 9,
            'Assault': 8,
            'Robbery': 7,
            'Rioting': 7,
            'Molestation': 6,
            'Domestic Violence': 6,
            'Chain Snatching': 5,
            'Burglary': 4,
            'Theft': 3,
            'Fraud': 3,
            'Drug Offenses': 4,
            'Cyber Crime': 5,
            'Eve Teasing': 2
        }
        return crime_type_series.map(severity_map)
    
    def prepare_ml_data(self, df):
        """Prepare data for ML training"""
        
        # Feature engineering
        X = df.copy()
        
        # Encode categorical variables
        X = pd.get_dummies(X, columns=['city', 'crime_type', 'season'], prefix=['city', 'crime', 'season'])
        
        # Select features
        ml_features = [col for col in X.columns if col not in ['incident_count', 'crime_severity']]
        
        # Ensure all expected features are present
        for feature in Config.FEATURES:
            if feature not in X.columns and f"{feature}_" not in ''.join(X.columns):
                print(f"Warning: Feature {feature} not found in data")
        
        return X[ml_features], X['incident_count']

# Usage example
if __name__ == "__main__":
    generator = CrimeDataGenerator()
    crime_data = generator.generate_dataset(save_to_file=True)
    print(f"Generated {len(crime_data)} records")
    print(crime_data.head())