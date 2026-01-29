from flask import Flask, render_template, jsonify, request
import pandas as pd
import numpy as np
import json
import warnings
warnings.filterwarnings('ignore')

app = Flask(__name__)

# Generate realistic crime data
def generate_crime_data():
    cities = ['Hyderabad', 'Mumbai', 'Kolkata', 'Bengaluru', 'Chennai']
    crime_types = ['Murder', 'Robbery', 'Burglary', 'Theft', 'Assault', 'Kidnapping', 'Cyber Crime', 'Drug Offenses']
    
    # Base rates per city
    base_rates = {
        'Hyderabad': {'Murder': 120, 'Robbery': 450, 'Burglary': 1800, 'Theft': 3500,
                     'Assault': 2500, 'Kidnapping': 150, 'Cyber Crime': 400, 'Drug Offenses': 600},
        'Mumbai': {'Murder': 180, 'Robbery': 1200, 'Burglary': 3500, 'Theft': 8000,
                  'Assault': 4500, 'Kidnapping': 300, 'Cyber Crime': 800, 'Drug Offenses': 1500},
        'Kolkata': {'Murder': 150, 'Robbery': 800, 'Burglary': 2200, 'Theft': 5000,
                   'Assault': 3500, 'Kidnapping': 200, 'Cyber Crime': 300, 'Drug Offenses': 900},
        'Bengaluru': {'Murder': 100, 'Robbery': 600, 'Burglary': 2500, 'Theft': 6000,
                     'Assault': 3200, 'Kidnapping': 180, 'Cyber Crime': 1200, 'Drug Offenses': 700},
        'Chennai': {'Murder': 90, 'Robbery': 400, 'Burglary': 1500, 'Theft': 4000,
                   'Assault': 2800, 'Kidnapping': 120, 'Cyber Crime': 500, 'Drug Offenses': 500}
    }
    
    # Crime trends (% change per year)
    trends = {
        'Murder': -0.03,      # Decreasing
        'Robbery': -0.02,     # Decreasing
        'Burglary': -0.01,    # Decreasing
        'Theft': 0.01,        # Increasing
        'Assault': 0.005,     # Increasing
        'Kidnapping': 0.02,   # Increasing
        'Cyber Crime': 0.15,  # Rapidly increasing
        'Drug Offenses': 0.04 # Increasing
    }
    
    data = []
    years = list(range(2015, 2024))  # Historical years
    
    for city in cities:
        for year in years:
            for crime in crime_types:
                base = base_rates[city][crime]
                trend = trends[crime]
                year_index = year - 2015
                
                # Calculate with trend
                incidents = base * (1 + trend) ** year_index
                
                # Add some randomness
                incidents *= np.random.uniform(0.9, 1.1)
                
                # Monthly breakdown
                for month in range(1, 13):
                    seasonal = 1 + 0.1 * np.sin(2 * np.pi * (month - 1) / 12)
                    monthly = max(1, int(incidents * seasonal / 12 * np.random.uniform(0.8, 1.2)))
                    
                    data.append({
                        'city': city,
                        'crime_type': crime,
                        'year': year,
                        'month': month,
                        'incidents': monthly
                    })
    
    return pd.DataFrame(data)

crime_df = generate_crime_data()

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/cities')
def get_cities():
    cities = crime_df['city'].unique().tolist()
    return jsonify(cities)

@app.route('/api/crime-types')
def get_crime_types():
    crimes = crime_df['crime_type'].unique().tolist()
    return jsonify(crimes)

@app.route('/api/years')
def get_years():
    historical = crime_df['year'].unique().tolist()
    predictions = list(range(2026, 2031))
    all_years = sorted(historical + predictions)
    return jsonify(all_years)

@app.route('/api/analyze', methods=['POST'])
def analyze():
    try:
        data = request.json
        city = data.get('city')
        crime_type = data.get('crime_type')
        selected_year = int(data.get('year'))
        
        # Get historical data
        historical = crime_df[
            (crime_df['city'] == city) & 
            (crime_df['crime_type'] == crime_type)
        ]
        
        if historical.empty:
            return jsonify({'error': 'No data found'})
        
        # Yearly totals
        yearly = historical.groupby('year')['incidents'].sum().reset_index()
        
        # Create predictions for 2026-2030
        predictions = []
        prediction_years = list(range(2026, 2031))
        
        if not yearly.empty:
            # Calculate average growth from last 3 years
            recent = yearly[yearly['year'] >= 2020]
            if len(recent) > 1:
                growth_rate = (recent['incidents'].iloc[-1] / recent['incidents'].iloc[0]) ** (1/(len(recent)-1)) - 1
            else:
                growth_rate = 0.02  # Default 2% growth
            
            last_value = yearly['incidents'].iloc[-1]
            
            for year in prediction_years:
                years_ahead = year - 2023
                predicted = last_value * (1 + growth_rate) ** years_ahead
                predicted *= np.random.uniform(0.95, 1.05)  # Add randomness
                
                predictions.append({
                    'year': year,
                    'predicted': int(predicted),
                    'type': 'prediction'
                })
        
        # Combine data for chart
        all_data = []
        
        # Add historical
        for _, row in yearly.iterrows():
            all_data.append({
                'year': int(row['year']),
                'incidents': int(row['incidents']),
                'type': 'historical'
            })
        
        # Add predictions
        for pred in predictions:
            all_data.append({
                'year': pred['year'],
                'incidents': pred['predicted'],
                'type': 'prediction'
            })
        
        # Sort by year
        all_data.sort(key=lambda x: x['year'])
        
        # Find data for selected year
        year_data = None
        for item in all_data:
            if item['year'] == selected_year:
                year_data = item
                break
        
        if not year_data:
            return jsonify({'error': 'Year not found'})
        
        # Find previous year data
        prev_year_data = None
        for item in all_data:
            if item['year'] == selected_year - 1:
                prev_year_data = item
                break
        
        # Calculate statistics
        current_incidents = year_data['incidents']
        
        if prev_year_data:
            prev_incidents = prev_year_data['incidents']
            change_pct = ((current_incidents - prev_incidents) / prev_incidents * 100) if prev_incidents > 0 else 0
        else:
            prev_incidents = 0
            change_pct = 0
        
        # Calculate 5-year average if available
        recent_5yr = [d for d in all_data if selected_year - 5 <= d['year'] <= selected_year - 1 and d['type'] == 'historical']
        if recent_5yr:
            avg_5yr = sum(d['incidents'] for d in recent_5yr) / len(recent_5yr)
            vs_5yr = ((current_incidents - avg_5yr) / avg_5yr * 100) if avg_5yr > 0 else 0
        else:
            avg_5yr = 0
            vs_5yr = 0
        
        # Find peak year
        historical_only = [d for d in all_data if d['type'] == 'historical']
        if historical_only:
            peak = max(historical_only, key=lambda x: x['incidents'])
            peak_year = peak['year']
            peak_value = peak['incidents']
        else:
            peak_year = None
            peak_value = 0
        
        return jsonify({
            'success': True,
            'city': city,
            'crime_type': crime_type,
            'selected_year': selected_year,
            'current_incidents': current_incidents,
            'previous_incidents': prev_incidents,
            'change_percentage': round(change_pct, 2),
            'trend': 'increasing' if change_pct > 0 else 'decreasing',
            'avg_5yr': round(avg_5yr, 2),
            'vs_5yr_percentage': round(vs_5yr, 2),
            'peak_year': peak_year,
            'peak_value': peak_value,
            'all_data': all_data,
            'predictions': predictions,
            'is_prediction': selected_year >= 2026
        })
        
    except Exception as e:
        return jsonify({'error': str(e)})

if __name__ == '__main__':
    print("Starting Crime Prediction System...")
    print("Open your browser and go to: http://localhost:5000")
    app.run(debug=True, port=5000)