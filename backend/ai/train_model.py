import pandas as pd
from sklearn.linear_model import LinearRegression
import joblib
import os

data = {
    'rainfall':    [100, 120,  80,  90, 110, 130,  70, 140],
    'temperature': [ 25,  28,  30,  27,  26,  29,  31,  24],
    'fertilizer':  [ 40,  50,  35,  45,  42,  55,  30,  60],
    'yield':       [3000, 3500, 2600, 3200, 3100, 3700, 2400, 3900],
}

df = pd.DataFrame(data)
X = df[['rainfall', 'temperature', 'fertilizer']]
y = df['yield']

model = LinearRegression()
model.fit(X, y)

output = os.path.join(os.path.dirname(__file__), 'yield_model.pkl')
joblib.dump(model, output)
print(f'Model trained and saved to {output}')
