import pandas as pd
import numpy as np
import joblib
import pickle
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer
import warnings
warnings.filterwarnings('ignore')
import matplotlib.pyplot as plt
import seaborn as sns
from config import Config
from data_preparation import CrimeDataGenerator

class CrimePredictor:
    """Machine Learning model for crime prediction"""
    
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_importances_ = None
        self.cv_scores_ = None
        
    def prepare_features(self, df):
        """Prepare features for training"""
        
        X = df.copy()
        y = X.pop('incident_count')
        
        # Encode categorical variables
        categorical_cols = ['city', 'crime_type']
        for col in categorical_cols:
            if col in X.columns:
                le = LabelEncoder()
                X[col] = le.fit_transform(X[col])
                self.label_encoders[col] = le
        
        # Scale numerical features
        numerical_cols = ['year', 'month', 'population_density', 'economic_index', 
                         'police_presence', 'temperature', 'humidity', 
                         'unemployment_rate', 'literacy_rate', 'youth_population']
        
        numerical_cols = [col for col in numerical_cols if col in X.columns]
        
        # Create feature set
        features = numerical_cols + categorical_cols
        
        return X[features], y, features
    
    def hyperparameter_tuning(self, X_train, y_train):
        """Perform hyperparameter tuning for Random Forest"""
        
        param_grid = {
            'n_estimators': [100, 200, 300],
            'max_depth': [10, 20, 30, None],
            'min_samples_split': [2, 5, 10],
            'min_samples_leaf': [1, 2, 4],
            'max_features': ['sqrt', 'log2']
        }
        
        rf = RandomForestRegressor(random_state=Config.RANDOM_STATE)
        grid_search = GridSearchCV(
            rf, param_grid, cv=5, 
            scoring='neg_mean_absolute_error',
            n_jobs=-1, verbose=1
        )
        
        grid_search.fit(X_train, y_train)
        
        print(f"Best parameters: {grid_search.best_params_}")
        print(f"Best score: {grid_search.best_score_}")
        
        return grid_search.best_estimator_
    
    def train(self, X, y, use_grid_search=False):
        """Train the Random Forest model"""
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=Config.TEST_SIZE, random_state=Config.RANDOM_STATE
        )
        
        # Scale features
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train model
        if use_grid_search:
            print("Performing hyperparameter tuning...")
            self.model = self.hyperparameter_tuning(X_train_scaled, y_train)
        else:
            print("Training Random Forest with default parameters...")
            self.model = RandomForestRegressor(**Config.RF_PARAMS)
            self.model.fit(X_train_scaled, y_train)
        
        # Cross-validation
        cv_scores = cross_val_score(
            self.model, X_train_scaled, y_train, 
            cv=5, scoring='neg_mean_absolute_error'
        )
        self.cv_scores_ = -cv_scores
        
        # Feature importance
        self.feature_importances_ = pd.DataFrame({
            'feature': X.columns,
            'importance': self.model.feature_importances_
        }).sort_values('importance', ascending=False)
        
        # Evaluate
        train_pred = self.model.predict(X_train_scaled)
        test_pred = self.model.predict(X_test_scaled)
        
        metrics = self.evaluate_model(y_train, y_test, train_pred, test_pred)
        
        return metrics
    
    def evaluate_model(self, y_train, y_test, y_train_pred, y_test_pred):
        """Evaluate model performance"""
        
        metrics = {
            'train_mae': mean_absolute_error(y_train, y_train_pred),
            'test_mae': mean_absolute_error(y_test, y_test_pred),
            'train_rmse': np.sqrt(mean_squared_error(y_train, y_train_pred)),
            'test_rmse': np.sqrt(mean_squared_error(y_test, y_test_pred)),
            'train_r2': r2_score(y_train, y_train_pred),
            'test_r2': r2_score(y_test, y_test_pred),
            'cv_mean_mae': self.cv_scores_.mean(),
            'cv_std_mae': self.cv_scores_.std()
        }
        
        print("\n" + "="*50)
        print("MODEL EVALUATION METRICS")
        print("="*50)
        print(f"Training MAE: {metrics['train_mae']:.2f}")
        print(f"Testing MAE: {metrics['test_mae']:.2f}")
        print(f"Training RMSE: {metrics['train_rmse']:.2f}")
        print(f"Testing RMSE: {metrics['test_rmse']:.2f}")
        print(f"Training R²: {metrics['train_r2']:.4f}")
        print(f"Testing R²: {metrics['test_r2']:.4f}")
        print(f"CV Mean MAE: {metrics['cv_mean_mae']:.2f} ± {metrics['cv_std_mae']:.2f}")
        print("="*50)
        
        return metrics
    
    def predict(self, features_df):
        """Make predictions"""
        
        # Encode categorical variables
        X = features_df.copy()
        for col, le in self.label_encoders.items():
            if col in X.columns:
                # Handle unseen labels
                X[col] = X[col].apply(lambda x: le.transform([x])[0] if x in le.classes_ else -1)
        
        # Scale features
        X_scaled = self.scaler.transform(X)
        
        # Make predictions
        predictions = self.model.predict(X_scaled)
        
        # Ensure non-negative predictions
        predictions = np.maximum(predictions, 0)
        
        return predictions
    
    def predict_future(self, city, crime_type, start_year, end_year):
        """Predict crime trends for future years"""
        
        predictions = []
        
        for year in range(start_year, end_year + 1):
            for month in range(1, 13):
                # Generate features for prediction
                features = self._create_prediction_features(city, crime_type, year, month)
                pred = self.predict(pd.DataFrame([features]))[0]
                
                predictions.append({
                    'year': year,
                    'month': month,
                    'city': city,
                    'crime_type': crime_type,
                    'predicted_incidents': round(pred, 2)
                })
        
        return pd.DataFrame(predictions)
    
    def _create_prediction_features(self, city, crime_type, year, month):
        """Create feature vector for prediction"""
        
        # Get base values
        generator = CrimeDataGenerator()
        profile = generator.city_profiles.get(city, generator.city_profiles['Hyderabad'])
        
        # Create feature dictionary
        features = {
            'city': city,
            'crime_type': crime_type,
            'year': year,
            'month': month,
            'population_density': profile['population'] * np.random.uniform(0.9, 1.1),
            'economic_index': np.random.uniform(0.5, 0.9),
            'police_presence': np.random.uniform(0.3, 0.8),
            'temperature': np.random.uniform(20, 35),
            'humidity': np.random.uniform(50, 90),
            'unemployment_rate': np.random.uniform(3, 8),
            'literacy_rate': np.random.uniform(75, 95),
            'youth_population': np.random.uniform(25, 40),
            'day_of_week': np.random.randint(0, 7),
            'season': 0 if month in [4, 5, 6, 7, 8, 9] else 1,
            'festival_month': 1 if month in generator.festival_months.get(city, []) else 0
        }
        
        return features
    
    def save_model(self, filename='crime_predictor.pkl'):
        """Save the trained model"""
        
        model_path = Config.get_model_path(filename)
        
        # Save all components
        model_data = {
            'model': self.model,
            'scaler': self.scaler,
            'label_encoders': self.label_encoders,
            'feature_importances': self.feature_importances_,
            'cv_scores': self.cv_scores_
        }
        
        joblib.dump(model_data, model_path)
        print(f"Model saved to {model_path}")
    
    def load_model(self, filename='crime_predictor.pkl'):
        """Load a trained model"""
        
        model_path = Config.get_model_path(filename)
        
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model file not found: {model_path}")
        
        model_data = joblib.load(model_path)
        
        self.model = model_data['model']
        self.scaler = model_data['scaler']
        self.label_encoders = model_data['label_encoders']
        self.feature_importances_ = model_data['feature_importances']
        self.cv_scores_ = model_data['cv_scores']
        
        print(f"Model loaded from {model_path}")
        
        return self

# Main training function
def train_and_save_model():
    """Main function to train and save the model"""
    
    print("Generating crime data...")
    generator = CrimeDataGenerator()
    crime_data = generator.generate_dataset(save_to_file=True)
    
    print("Preparing data for ML...")
    predictor = CrimePredictor()
    X, y, features = predictor.prepare_features(crime_data)
    
    print(f"Training data shape: {X.shape}")
    print(f"Features: {features}")
    
    print("Training model...")
    metrics = predictor.train(X, y, use_grid_search=False)
    
    print("\nFeature Importances:")
    print(predictor.feature_importances_.head(10))
    
    # Save model
    predictor.save_model()
    
    # Generate sample predictions
    print("\nGenerating sample predictions...")
    sample_preds = predictor.predict_future('Mumbai', 'Cyber Crime', 2024, 2024)
    print(f"Sample 2024 predictions for Cyber Crime in Mumbai:")
    print(sample_preds.head())
    
    return predictor, metrics

if __name__ == "__main__":
    predictor, metrics = train_and_save_model()